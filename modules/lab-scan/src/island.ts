import './lab_scan.css';
import {
  parseInstrumentOcrText,
  parseLabNoteText,
  type LabNoteAction,
  type ParsedReadingCandidate,
} from './engine/parser';
import {
  formatReadingsCsv,
  formatReadingsMarkdown,
  groupReadingsBySession,
} from './engine/stats_export';
import type {
  InstrumentType,
  LabReading,
  LabSyncedState,
  ScanPhotoSummary,
  StoichHostBridge,
} from './types';

interface LabOcrNativePlugin {
  isAvailable?: () => Promise<{ available: boolean; engine: string }>;
  recognizeBase64?: (opts: {
    base64Image: string;
    roi?: { x: number; y: number; width: number; height: number };
  }) => Promise<{ rawText: string; blocks: string[] }>;
  captureAndRecognize?: () => Promise<{ rawText: string; blocks: string[] }>;
  shareTextFile?: (opts: {
    filename: string;
    mimeType: string;
    content: string;
  }) => Promise<{ shared: boolean }>;
}

function getNativeLabOcr(): LabOcrNativePlugin | null {
  const cap = (window as unknown as {
    Capacitor?: { Plugins?: { LabOcr?: LabOcrNativePlugin } };
  }).Capacitor;
  return cap?.Plugins?.LabOcr ?? null;
}

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeImageDataUrl(url: unknown): string {
  const s = String(url ?? '');
  return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';
}

function uid(): string {
  return `lab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function fmtStat(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e5 || abs < 1e-3) return n.toExponential(3);
  return Number(n.toPrecision(4)).toString();
}

interface LabScanUI {
  scanMode: 'meter' | 'note';
  cameraActive: boolean;
  cameraError: string | null;
  ocrBusy: boolean;
  rawOcrInput: string;
  noteInput: string;
  noteActions: LabNoteAction[];
  candidates: ParsedReadingCandidate[];

  // Confirm / Manual entry form
  value: string;
  unit: string;
  instrumentType: InstrumentType;
  sampleLabel: string;
  sessionTag: string;
  wavelengthNm: string;
  tempC: string;
  note: string;
  source: 'ocr' | 'manual';

  // Filter for export/display
  sessionFilter: string;

  // R2 Photo Vault pending snapshot (temporary in-memory only, never in localStorage)
  pendingPhotoDataUrl: string | null;
  pendingPhotoName: string;
  attachPhoto: boolean;
}

const DEFAULT_UNITS = ['g', 'mg', 'µg', 'pH', 'mV', 'Abs', '%T', 'nm', '°C', 'K', 'mL', 'µL', 'L'];

let activeContainer: HTMLElement | null = null;
let activeBridge: StoichHostBridge | null = null;
let unsubscribeBridge: (() => void) | null = null;
let unsubscribePhotos: (() => void) | null = null;
let syncedState: LabSyncedState = { readings: [] };
let readingPhotosById: Record<string, ScanPhotoSummary[]> = {};
let mediaStream: MediaStream | null = null;

function localDateKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

async function refreshReadingPhotos(): Promise<void> {
  if (!activeBridge?.listScanPhotos) {
    readingPhotosById = {};
    return;
  }
  try {
    const items = await activeBridge.listScanPhotos({ targetType: 'reading' });
    const next: Record<string, ScanPhotoSummary[]> = {};
    for (const p of items) {
      if (!next[p.targetId]) next[p.targetId] = [];
      next[p.targetId].push(p);
    }
    readingPhotosById = next;
  } catch {
    readingPhotosById = {};
  }
}

let ui: LabScanUI = {
  scanMode: 'meter',
  cameraActive: false,
  cameraError: null,
  ocrBusy: false,
  rawOcrInput: '',
  noteInput: '',
  noteActions: [],
  candidates: [],
  value: '',
  unit: 'g',
  instrumentType: 'balance',
  sampleLabel: '',
  sessionTag: '',
  wavelengthNm: '',
  tempC: '',
  note: '',
  source: 'manual',
  sessionFilter: '__all__',
  pendingPhotoDataUrl: null,
  pendingPhotoName: '',
  attachPhoto: true,
};

function stopCamera(): void {
  if (mediaStream) {
    mediaStream.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  }
  ui.cameraActive = false;
}

function commitSynced(updater: (prev: LabSyncedState) => LabSyncedState): void {
  syncedState = updater(syncedState);
  activeBridge?.saveModuleState(syncedState);
}

function applyCandidate(c: ParsedReadingCandidate, src: 'ocr' | 'manual' = 'ocr'): void {
  ui.value = String(c.value);
  ui.unit = c.unit;
  ui.instrumentType = c.instrumentType;
  if (c.wavelengthNm !== null) ui.wavelengthNm = String(c.wavelengthNm);
  if (c.tempC !== null) ui.tempC = String(c.tempC);
  ui.source = src;
}

function handleParsedRawOcr(rawText: string, src: 'ocr' | 'manual'): void {
  if (ui.scanMode === 'note') {
    ui.noteInput = rawText;
    const parsedNote = parseLabNoteText(rawText);
    ui.noteActions = parsedNote.actions;
    activeBridge?.showToast?.(
      parsedNote.actions.length > 0
        ? `Detected ${parsedNote.actions.length} chemistry action${parsedNote.actions.length === 1 ? '' : 's'}`
        : 'No structured chemistry actions detected — try adding units, pH, or formulas'
    );
    return;
  }
  ui.rawOcrInput = rawText;
  const parsed = parseInstrumentOcrText(rawText);
  ui.candidates = parsed.candidates;
  if (parsed.best) {
    applyCandidate(parsed.best, src);
    activeBridge?.showToast?.(
      `Extracted ${parsed.best.value} ${parsed.best.unit} — tap Log Reading to save`
    );
  } else {
    activeBridge?.showToast?.('No numeric instrument reading found — enter manually');
  }
}

function dispatchNoteAction(action: LabNoteAction): void {
  if (action.kind === 'buffer') {
    activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
      kind: 'buffer',
      pH: action.pH,
      pKa: action.pKa,
      baseConc: action.baseConc,
      acidConc: action.acidConc,
      concUnit: action.concUnit,
      tempC: action.tempC,
      label: action.matchedBufferName || 'Lab note',
    });
  } else if (action.kind === 'titration') {
    activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
      kind: 'titration',
      points: action.points,
      tempC: action.tempC,
      label: 'Lab note titration',
    });
  } else if (action.kind === 'beer_lambert') {
    activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
      kind: 'beer_lambert',
      wavelengthNm: action.wavelengthNm,
      standards: action.standards,
      concUnit: action.concUnit,
      unknownAbs: action.unknownAbs,
      label: 'Lab note spec',
    });
  } else if (action.kind === 'molarity') {
    activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
      kind: 'molarity',
      mass: action.mass,
      massUnit: action.massUnit,
      volume: action.volume,
      volumeUnit: action.volumeUnit,
      formula: action.formula,
      label: 'Lab note prep',
    });
  } else if (action.kind === 'dilution') {
    activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
      kind: 'dilution',
      c1: action.c1,
      c1Unit: action.c1Unit,
      v1: action.v1,
      v1Unit: action.v1Unit,
      c2: action.c2,
      c2Unit: action.c2Unit,
      v2: action.v2,
      v2Unit: action.v2Unit,
      label: 'Lab note dilution',
    });
  } else if (action.kind === 'formula') {
    activeBridge?.openModuleWithPayload?.('pchem', 'stoich', {
      kind: 'formula',
      formula: action.formula,
    });
  } else if (action.kind === 'equation') {
    activeBridge?.openModuleWithPayload?.('pchem', 'stoich', {
      kind: 'equation',
      equation: action.equation,
    });
  } else if (action.kind === 'timer') {
    activeBridge?.startLabTimer?.({ task: action.task, durationMin: action.durationMin });
  } else if (action === null) {
    return;
  } else if (action.kind === 'task') {
    activeBridge?.addProtocolTask?.(action.text);
  } else if (action.kind === 'orgo') {
    activeBridge?.openModuleWithPayload?.('orgo', '', {
      deckId: action.deckId,
      query: action.query,
    });
  }
}

async function startLiveViewfinder(): Promise<void> {
  ui.cameraError = null;
  if (!navigator.mediaDevices?.getUserMedia) {
    ui.cameraError = 'Live camera stream unavailable in this browser; use Capture Photo or Manual Entry.';
    render();
    return;
  }
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' } },
      audio: false,
    });
    ui.cameraActive = true;
    render();
    const video = activeContainer?.querySelector<HTMLVideoElement>('#ls-video');
    if (video && mediaStream) {
      video.srcObject = mediaStream;
      await video.play().catch(() => {});
    }
  } catch (err) {
    ui.cameraError =
      err instanceof Error ? err.message : 'Camera permission denied.';
    ui.cameraActive = false;
    render();
  }
}

async function scanFromLiveViewfinder(): Promise<void> {
  const native = getNativeLabOcr();
  const video = activeContainer?.querySelector<HTMLVideoElement>('#ls-video');
  if (!video || !video.videoWidth || !video.videoHeight) {
    activeBridge?.showToast?.('Start camera viewfinder first');
    return;
  }

  // Capture ROI rectangle matching .ls-roi-box (12%, 28%, 76%, 44%)
  const canvas = document.createElement('canvas');
  const sx = Math.round(video.videoWidth * 0.12);
  const sy = Math.round(video.videoHeight * 0.28);
  const sw = Math.max(1, Math.round(video.videoWidth * 0.76));
  const sh = Math.max(1, Math.round(video.videoHeight * 0.44));
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
  const base64Image = canvas.toDataURL('image/jpeg', 0.9);
  ui.pendingPhotoDataUrl = base64Image;
  ui.pendingPhotoName = 'ROI capture';
  ui.attachPhoto = true;

  if (!native?.recognizeBase64) {
    activeBridge?.showToast?.(
      'Snapshot ready to attach. Offline ML Kit OCR runs natively on Stoich Android APK.'
    );
    render();
    return;
  }

  ui.ocrBusy = true;
  render();
  try {
    const res = await native.recognizeBase64({ base64Image });
    handleParsedRawOcr(res.rawText || '', 'ocr');
  } catch (err) {
    activeBridge?.showToast?.(
      err instanceof Error ? err.message : 'Offline OCR failed'
    );
  } finally {
    ui.ocrBusy = false;
    render();
  }
}

async function captureNativeIntentOcr(): Promise<void> {
  const native = getNativeLabOcr();
  if (!native?.captureAndRecognize) {
    activeBridge?.showToast?.('Native ML Kit camera capture is available on the Android APK');
    return;
  }
  ui.ocrBusy = true;
  render();
  try {
    const res = await native.captureAndRecognize();
    handleParsedRawOcr(res.rawText || '', 'ocr');
  } catch (err) {
    activeBridge?.showToast?.(
      err instanceof Error ? err.message : 'Camera capture cancelled'
    );
  } finally {
    ui.ocrBusy = false;
    render();
  }
}

async function exportReadings(
  readings: LabReading[],
  format: 'csv' | 'md',
  mode: 'copy' | 'file' | 'note',
  scopeLabel: string
): Promise<void> {
  if (readings.length === 0) {
    activeBridge?.showToast?.('No readings in current filter to export');
    return;
  }
  const content =
    format === 'csv'
      ? formatReadingsCsv(readings)
      : formatReadingsMarkdown(readings, `Lab Readings · ${scopeLabel}`);

  if (mode === 'note') {
    if (activeBridge?.appendToTodayLabNote) {
      activeBridge.appendToTodayLabNote(content);
    } else {
      activeBridge?.showToast?.('Lab Notes bridge unavailable');
    }
    return;
  }

  if (mode === 'copy') {
    try {
      await navigator.clipboard.writeText(content);
      activeBridge?.showToast?.(`Copied ${format.toUpperCase()} to clipboard`);
    } catch {
      activeBridge?.showToast?.('Clipboard unavailable — try File Export');
    }
    return;
  }

  const stamp = new Date().toISOString().slice(0, 10);
  const slug = scopeLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24) || 'all';
  const filename = `stoich-lab-${slug}-${stamp}.${format}`;
  const mimeType = format === 'csv' ? 'text/csv' : 'text/markdown';

  const native = getNativeLabOcr();
  if (native?.shareTextFile) {
    try {
      await native.shareTextFile({ filename, mimeType, content });
      return;
    } catch {
      // Fallback to Blob download below
    }
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  activeBridge?.showToast?.(`Saved ${filename}`);
}

function render(): void {
  if (!activeContainer) return;
  const nativeAvailable = Boolean(getNativeLabOcr());
  const allActive = (syncedState.readings || []).filter((r) => !r.deletedAt);
  const allGroups = groupReadingsBySession(allActive);
  const sessionNames = allGroups.map((g) => g.sessionTag);

  const filteredReadings =
    ui.sessionFilter === '__all__'
      ? allActive
      : allActive.filter(
          (r) => ((r.sessionTag || '').trim() || 'General') === ui.sessionFilter
        );
  const filteredGroups = groupReadingsBySession(filteredReadings);
  const scopeLabel = ui.sessionFilter === '__all__' ? 'All Sessions' : ui.sessionFilter;

  const activeExp = activeBridge?.getActiveExperiment?.() ?? null;
  activeContainer.innerHTML = `
    <div id="lab-scan-root">
      ${activeExp ? `<div style="display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:var(--bg-card);border:1px solid var(--border)"><span class="ls-meta ls-meta--ok">Active run</span><span style="color:var(--text);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(activeExp.title)}</span><span style="margin-left:auto;font-size:11px;color:var(--text-muted)">Readings auto-link</span></div>` : ''}
      <div class="ls-chip-row" role="tablist" aria-label="Scanner mode" style="margin-bottom:2px">
        <button type="button" class="ls-chip${ui.scanMode === 'meter' ? ' is-active' : ''}" role="tab" aria-selected="${ui.scanMode === 'meter'}" data-action="set-mode" data-mode="meter" style="${ui.scanMode === 'meter' ? 'border-color:var(--accent);color:var(--accent);background:var(--accent-soft)' : ''}">Meter / Display</button>
        <button type="button" class="ls-chip${ui.scanMode === 'note' ? ' is-active' : ''}" role="tab" aria-selected="${ui.scanMode === 'note'}" data-action="set-mode" data-mode="note" style="${ui.scanMode === 'note' ? 'border-color:var(--accent);color:var(--accent);background:var(--accent-soft)' : ''}">Lab Note → Actions</button>
      </div>

      ${ui.scanMode === 'note' ? `
      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Lab note scanner and smart router</h3>
            <p class="ls-sub">Scan a notebook/whiteboard or paste notes to jump directly into PChem pH, titration, Beer-Lambert, molarity, Orgo decks, timers, or tasks.</p>
          </div>
          <span class="ls-meta ${nativeAvailable ? 'ls-meta--ok' : ''}">${nativeAvailable ? 'ML Kit offline' : 'Text & paste'}</span>
        </div>

        ${nativeAvailable ? `
        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="native-camera-ocr" ${ui.ocrBusy ? 'disabled' : ''}>${ui.ocrBusy ? 'Scanning…' : 'Scan note page'}</button>
        </div>` : ''}

        <div class="ls-field">
          <label class="ls-label" for="ls-note-scan">Lab note text</label>
          <textarea id="ls-note-scan" name="noteInput" class="ls-input ls-input--prose" data-bind="noteInput" rows="5" style="min-height:112px;resize:vertical;padding:10px 12px" placeholder="Example:&#10;Acetate buffer pH 4.94 at 25.0 °C&#10;0.10 M CH3COOH and 0.15 M NaOAc&#10;1.245 g NaCl in 250 mL&#10;Stir 15 min&#10;TODO: calibrate pH probe 4.01/7.00">${esc(ui.noteInput)}</textarea>
        </div>

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="analyze-note">Detect chemistry actions</button>
          <button type="button" class="ls-btn" data-action="save-scanned-note">Save to today's Lab Note</button>
          <label class="ls-btn" style="cursor:pointer">
            <span>Attach photo</span>
            <input type="file" accept="image/*" capture="environment" data-action="pick-photo-file" style="display:none" />
          </label>
          <button type="button" class="ls-btn" data-action="clear-note">Clear</button>
        </div>

        ${safeImageDataUrl(ui.pendingPhotoDataUrl) ? `
          <div class="ls-photo-preview">
            <img src="${safeImageDataUrl(ui.pendingPhotoDataUrl)}" alt="Pending note photo preview" />
            <div style="flex:1;min-width:0">
              <div style="font-size:12px;color:var(--text);font-weight:500">${esc(ui.pendingPhotoName || 'Attached photo')}</div>
              <div class="ls-sub" style="font-size:11px">Will compress &amp; attach to today's Lab Note on save</div>
            </div>
            <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="clear-pending-photo">×</button>
          </div>
        ` : ''}

        ${ui.noteActions.length > 0 ? `
          <div style="display:grid;gap:8px;margin-top:6px">
            <span class="ls-label">Detected actions (${ui.noteActions.length})</span>
            ${ui.noteActions.map((a, idx) => `
              <div class="ls-reading-row" style="align-items:center">
                <div>
                  <div style="font-size:13px;font-weight:500;color:var(--text)">${esc(a.label)}</div>
                  <div class="ls-sub" style="font-size:11.5px">${esc(a.summary)}</div>
                </div>
                <button type="button" class="ls-btn ls-btn--sm ls-btn--primary" data-action="run-note-action" data-idx="${idx}">Open →</button>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </section>
      ` : `
      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Instrument capture and 7-segment parser</h3>
            <p class="ls-sub">${
              nativeAvailable
                ? 'Bundled offline ML Kit OCR active. Align the display inside the green frame.'
                : 'Paste or type a display readout below. On-device camera OCR activates in the Android APK.'
            }</p>
          </div>
          <span class="ls-meta ${nativeAvailable ? 'ls-meta--ok' : ''}">
            ${nativeAvailable ? 'ML Kit offline' : 'Web fallback'}
          </span>
        </div>

        ${
          ui.cameraActive
            ? `
          <div class="ls-viewfinder">
            <video id="ls-video" class="ls-video" playsinline muted autoplay></video>
            <div class="ls-roi-box">
              <span class="ls-roi-label">Align balance, pH, or spec display</span>
            </div>
          </div>
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--primary" data-action="scan-roi" ${ui.ocrBusy ? 'disabled' : ''}>${ui.ocrBusy ? 'Scanning…' : 'Scan ROI display'}</button>
            <button type="button" class="ls-btn" data-action="stop-cam">Stop camera</button>
          </div>
        `
            : `
          <div class="ls-actions">
            <button type="button" class="ls-btn ${nativeAvailable ? 'ls-btn--primary' : ''}" data-action="start-cam">Open ROI viewfinder</button>
            ${
              nativeAvailable
                ? `<button type="button" class="ls-btn" data-action="native-camera-ocr" ${ui.ocrBusy ? 'disabled' : ''}>Capture photo</button>`
                : ''
            }
          </div>
        `
        }

        ${ui.cameraError ? `<div class="ls-sub" style="color:var(--amber)">${esc(ui.cameraError)}</div>` : ''}

        <div class="ls-field">
          <label class="ls-label" for="ls-raw-ocr">Raw display text</label>
          <div style="display:flex;gap:8px">
            <input id="ls-raw-ocr" name="rawOcrInput" class="ls-input" data-bind="rawOcrInput" value="${esc(ui.rawOcrInput)}" placeholder='TARE O.4281 g · pH 7.4l 24.8 °C · 0.384 Abs 540 nm' />
            <button type="button" class="ls-btn" data-action="parse-raw">Parse</button>
          </div>
        </div>

        ${
          ui.candidates.length > 0
            ? `
          <div class="ls-chip-row">
            ${ui.candidates
              .map(
                (c, idx) =>
                  `<button type="button" class="ls-chip" data-action="pick-cand" data-idx="${idx}">${c.value} ${esc(c.unit)} (${Math.round(c.confidence * 100)}%)</button>`
              )
              .join('')}
          </div>
        `
            : ''
        }
      </section>

      <section class="ls-card">
        <div class="ls-row">
          <h3 class="ls-title">Confirm and log reading</h3>
          <span class="ls-meta">${ui.source === 'ocr' ? 'OCR extracted' : 'Manual entry'}</span>
        </div>

        <div class="ls-grid-2">
          <div class="ls-field">
            <label class="ls-label" for="ls-value">Reading value</label>
            <input id="ls-value" name="value" class="ls-input" data-bind="value" value="${esc(ui.value)}" placeholder="0.4281" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-unit">Unit</label>
            <select id="ls-unit" name="unit" class="ls-select" data-bind="unit">
              ${DEFAULT_UNITS.map((u) => `<option value="${esc(u)}"${u === ui.unit ? ' selected' : ''}>${esc(u)}</option>`).join('')}
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-instrument">Instrument</label>
            <select id="ls-instrument" name="instrumentType" class="ls-select ls-input--prose" data-bind="instrumentType">
              <option value="balance"${ui.instrumentType === 'balance' ? ' selected' : ''}>Analytical balance</option>
              <option value="ph_meter"${ui.instrumentType === 'ph_meter' ? ' selected' : ''}>pH / mV meter</option>
              <option value="spec"${ui.instrumentType === 'spec' ? ' selected' : ''}>Spectrophotometer</option>
              <option value="burette"${ui.instrumentType === 'burette' ? ' selected' : ''}>Burette / pipette</option>
              <option value="thermometer"${ui.instrumentType === 'thermometer' ? ' selected' : ''}>Thermometer</option>
              <option value="other"${ui.instrumentType === 'other' ? ' selected' : ''}>Other</option>
            </select>
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-session-tag">Experiment or session tag</label>
            <input id="ls-session-tag" name="sessionTag" class="ls-input ls-input--prose" data-bind="sessionTag" value="${esc(ui.sessionTag)}" placeholder="Titration #2" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-sample-label">Sample label</label>
            <input id="ls-sample-label" name="sampleLabel" class="ls-input ls-input--prose" data-bind="sampleLabel" value="${esc(ui.sampleLabel)}" placeholder="Trial 1 · Std 50 mM" />
          </div>
          <div class="ls-field">
            <label class="ls-label" for="ls-wavelength">Wavelength (nm) and temp (°C)</label>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <input id="ls-wavelength" name="wavelengthNm" class="ls-input" data-bind="wavelengthNm" aria-label="Wavelength in nanometers" value="${esc(ui.wavelengthNm)}" placeholder="nm" />
              <input id="ls-temp" name="tempC" class="ls-input" data-bind="tempC" aria-label="Temperature in degrees Celsius" value="${esc(ui.tempC)}" placeholder="°C" />
            </div>
          </div>
        </div>

        ${
          sessionNames.length > 0
            ? `<div class="ls-chip-row">${sessionNames
                .slice(0, 6)
                .map(
                  (s) =>
                    `<button type="button" class="ls-chip" data-action="fill-session" data-val="${esc(s)}">${esc(s)}</button>`
                )
                .join('')}</div>`
            : ''
        }

        <div class="ls-field">
          <label class="ls-label" for="ls-note">Note (optional)</label>
          <input id="ls-note" name="note" class="ls-input ls-input--prose" data-bind="note" value="${esc(ui.note)}" placeholder="After 3rd recrystallization" />
        </div>

        ${safeImageDataUrl(ui.pendingPhotoDataUrl) ? `
          <div class="ls-photo-preview">
            <img src="${safeImageDataUrl(ui.pendingPhotoDataUrl)}" alt="Pending reading snapshot" />
            <div style="flex:1;min-width:0">
              <label style="display:flex;align-items:center;gap:6px;font-size:12px;color:var(--text);cursor:pointer">
                <input type="checkbox" data-action="toggle-attach-photo" ${ui.attachPhoto ? 'checked' : ''} />
                <span>Attach compressed photo to reading</span>
              </label>
              <div class="ls-sub" style="font-size:11px">Stored in IndexedDB offline · syncs to R2 vault</div>
            </div>
            <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="clear-pending-photo">×</button>
          </div>
        ` : ''}

        <div class="ls-actions">
          <button type="button" class="ls-btn ls-btn--primary" data-action="save-reading">Log reading</button>
          <label class="ls-btn" style="cursor:pointer">
            <span>Attach photo</span>
            <input type="file" accept="image/*" capture="environment" data-action="pick-photo-file" style="display:none" />
          </label>
          <button type="button" class="ls-btn" data-action="clear-form">Clear</button>
        </div>
      </section>
      `}

      <section class="ls-card">
        <div class="ls-row">
          <div>
            <h3 class="ls-title">Session readings and replicate stats</h3>
            <p class="ls-sub">Grouped by experiment with n, mean ± SD, %RSD, PChem handoff, and Markdown or CSV export</p>
          </div>
          ${
            allActive.length > 0
              ? `<select id="ls-session-filter" name="sessionFilter" aria-label="Filter readings by session" class="ls-select ls-input--prose" data-bind="sessionFilter" style="width:auto;min-width:144px;height:32px;font-size:12px">
                  <option value="__all__"${ui.sessionFilter === '__all__' ? ' selected' : ''}>All sessions (${allActive.length})</option>
                  ${sessionNames
                    .map(
                      (s) =>
                        `<option value="${esc(s)}"${ui.sessionFilter === s ? ' selected' : ''}>${esc(s)}</option>`
                    )
                    .join('')}
                </select>`
              : ''
          }
        </div>

        ${
          filteredGroups.length === 0
            ? `<p class="ls-sub">No readings logged yet. Parse a display readout or enter a value above.</p>`
            : `
          <div class="ls-actions">
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-note">Insert table into today's note</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-copy">Copy Markdown</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-copy">Copy CSV</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-csv-file">Export .csv</button>
            <button type="button" class="ls-btn ls-btn--sm" data-action="export-md-file">Export .md</button>
          </div>
          ${filteredGroups
            .map(
              (grp) => `
              <div class="ls-session">
                <div class="ls-row">
                  <strong style="font-size:13px;font-weight:500">${esc(grp.sessionTag)}</strong>
                  <span class="ls-meta">${grp.readings.length} reading${grp.readings.length === 1 ? '' : 's'}</span>
                </div>
                <div class="ls-stat-strip">
                  ${grp.statsByUnit
                    .map((s) => {
                      if (s.n >= 2 && s.sd !== null) {
                        const rsd =
                          s.rsdPercent !== null ? ` · ${s.rsdPercent.toFixed(2)}% RSD` : '';
                        return `<span class="ls-stat-pill">n=${s.n} · ${fmtStat(s.mean)} ± ${fmtStat(s.sd)} ${esc(s.unit)}${rsd}</span>`;
                      }
                      return `<span class="ls-stat-pill">n=1 · ${fmtStat(s.mean)} ${esc(s.unit)}</span>`;
                    })
                    .join('')}
                </div>
                ${grp.readings
                  .map(
                    (r) => `
                  <div class="ls-reading-row">
                    <div>
                      <div class="ls-val">${r.value} ${esc(r.unit)}</div>
                      <div class="ls-sub" style="font-size:11px">
                        ${esc(r.sampleLabel || r.instrumentType)}
                        ${r.wavelengthNm !== null ? ` · ${r.wavelengthNm} nm` : ''}
                        ${r.tempC !== null ? ` · ${r.tempC} °C` : ''}
                        · ${new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        · ${esc(r.source)}
                      </div>
                      ${r.note ? `<div class="ls-sub" style="font-size:11px;color:var(--text-muted)">${esc(r.note)}</div>` : ''}
                      ${(readingPhotosById[r.id] || []).length > 0 ? `
                        <div class="ls-thumb-row">
                          ${(readingPhotosById[r.id] || []).map((p) => `
                            <button type="button" class="ls-thumb-btn" data-action="open-photo" data-photo-id="${esc(p.id)}" title="${p.uploaded ? 'Synced to R2 vault' : 'Stored locally (pending upload)'}">
                              ${safeImageDataUrl(p.thumbDataUrl)
                                ? `<img src="${safeImageDataUrl(p.thumbDataUrl)}" alt="Reading photo" />`
                                : `<span class="ls-thumb-placeholder">IMG</span>`}
                              <span class="ls-thumb-dot ${p.uploaded ? 'is-synced' : ''}"></span>
                            </button>
                          `).join('')}
                        </div>
                      ` : ''}
                    </div>
                    <div class="ls-actions">
                      <button type="button" class="ls-btn ls-btn--sm" data-action="send-pchem" data-id="${esc(r.id)}">Send to PChem →</button>
                      <button type="button" class="ls-btn ls-btn--sm ls-btn--danger" data-action="del-reading" data-id="${esc(r.id)}">×</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
                ${grp.readings.filter((r) => r.unit.toLowerCase() === 'ph').length >= 2 || grp.readings.filter((r) => r.unit === 'Abs').length >= 2 ? `
                  <div class="ls-actions" style="margin-top:6px">
                    ${grp.readings.filter((r) => r.unit.toLowerCase() === 'ph').length >= 2
                      ? `<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-titration" data-session="${esc(grp.sessionTag)}">Plot pH readings in Titration →</button>`
                      : ''}
                    ${grp.readings.filter((r) => r.unit === 'Abs').length >= 2
                      ? `<button type="button" class="ls-btn ls-btn--sm" data-action="send-session-bl" data-session="${esc(grp.sessionTag)}">Send Abs readings to Beer-Lambert →</button>`
                      : ''}
                  </div>
                ` : ''}
              </div>
            `
                )
                .join('')}`
        }
      </section>
    </div>
  `;

  bindEvents(activeContainer, filteredReadings, scopeLabel);
  // Preserve live camera preview across any re-render (e.g. photo upload completion or session filter change)
  if (ui.cameraActive && mediaStream) {
    const video = activeContainer.querySelector<HTMLVideoElement>('#ls-video');
    if (video && video.srcObject !== mediaStream) {
      video.srcObject = mediaStream;
      void video.play().catch(() => {});
    }
  }
}

function bindEvents(
  root: HTMLElement,
  filteredReadings: LabReading[],
  scopeLabel: string
): void {
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[data-bind]').forEach((el) => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      const key = el.dataset.bind as keyof LabScanUI;
      (ui as unknown as Record<string, string>)[key] = el.value;
      if (key === 'sessionFilter') render();
    });
  });

  root.querySelectorAll<HTMLInputElement>('input[data-action="pick-photo-file"]').forEach((input) => {
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          ui.pendingPhotoDataUrl = reader.result;
          ui.pendingPhotoName = file.name || 'Attached photo';
          ui.attachPhoto = true;
          render();
        }
      };
      reader.readAsDataURL(file);
    });
  });

  root.querySelectorAll<HTMLInputElement>('input[data-action="toggle-attach-photo"]').forEach((chk) => {
    chk.addEventListener('change', () => {
      ui.attachPhoto = chk.checked;
    });
  });

  root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    if (el.tagName === 'INPUT') return;
    el.addEventListener('click', () => {
      const action = el.dataset.action;
      if (action === 'set-mode') {
        ui.scanMode = el.dataset.mode === 'note' ? 'note' : 'meter';
        if (ui.scanMode === 'note') stopCamera();
        render();
      } else if (action === 'clear-pending-photo') {
        ui.pendingPhotoDataUrl = null;
        ui.pendingPhotoName = '';
        render();
      } else if (action === 'open-photo') {
        const pid = el.dataset.photoId;
        if (pid) activeBridge?.openScanPhoto?.(pid);
      } else if (action === 'analyze-note') {
        ui.noteActions = parseLabNoteText(ui.noteInput).actions;
        if (ui.noteActions.length === 0) {
          activeBridge?.showToast?.('No structured chemistry actions detected');
        }
        render();
      } else if (action === 'save-scanned-note') {
        const text = ui.noteInput.trim();
        if (!text && !ui.pendingPhotoDataUrl) {
          activeBridge?.showToast?.('Enter note text or attach a photo first');
          return;
        }
        if (text) {
          activeBridge?.appendToTodayLabNote?.(`### Scanned Lab Note\n\n${text}`);
        }
        if (ui.pendingPhotoDataUrl && activeBridge?.saveScanPhoto) {
          const dataUrl = ui.pendingPhotoDataUrl;
          ui.pendingPhotoDataUrl = null;
          ui.pendingPhotoName = '';
          void activeBridge.saveScanPhoto({
            targetType: 'note',
            targetId: localDateKey(),
            source: dataUrl,
            ocrText: text,
            caption: 'Scanned lab note',
          }).then(() => {
            activeBridge?.showToast?.("Photo attached to today's Lab Note");
            void refreshReadingPhotos().then(() => render());
          }).catch((err) => {
            activeBridge?.showToast?.(err instanceof Error ? err.message : 'Photo save failed');
          });
        }
        render();
      } else if (action === 'clear-note') {
        ui.noteInput = '';
        ui.noteActions = [];
        ui.pendingPhotoDataUrl = null;
        ui.pendingPhotoName = '';
        render();
      } else if (action === 'run-note-action') {
        const act = ui.noteActions[Number(el.dataset.idx)];
        if (act) dispatchNoteAction(act);
      } else if (action === 'send-session-titration') {
        const tag = el.dataset.session || 'General';
        const phRows = (syncedState.readings || [])
          .filter((r) => !r.deletedAt && ((r.sessionTag || '').trim() || 'General') === tag && r.unit.toLowerCase() === 'ph')
          .sort((a, b) => a.timestamp - b.timestamp);
        let inferredAxes = 0;
        const pts = phRows.map((r, i) => {
          const volMatch = (r.sampleLabel + ' ' + r.note).match(/(\d+(?:\.\d+)?)\s*mL\b/i);
          if (!volMatch) inferredAxes++;
          return { volumeMl: volMatch ? Number(volMatch[1]) : i * 5, pH: r.value };
        });
        if (inferredAxes > 0) {
          activeBridge?.showToast?.(
            `Note: ${inferredAxes} point${inferredAxes === 1 ? '' : 's'} lacked mL labels — placeholder volumes used (verify X-axis)`
          );
        }
        const tempRow = phRows.find((r) => r.tempC !== null);
        activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
          kind: 'titration',
          points: pts,
          tempC: tempRow?.tempC ?? null,
          label: tag,
        });
      } else if (action === 'send-session-bl') {
        const tag = el.dataset.session || 'General';
        const absRows = (syncedState.readings || [])
          .filter((r) => !r.deletedAt && ((r.sessionTag || '').trim() || 'General') === tag && r.unit === 'Abs')
          .sort((a, b) => a.timestamp - b.timestamp);
        let inferredAxes = 0;
        const stds = absRows.map((r, i) => {
          const cMatch = (r.sampleLabel + ' ' + r.note).match(/(\d+(?:\.\d+)?)\s*(?:uM|µM|mM|M)\b/i);
          if (!cMatch) inferredAxes++;
          return { conc: cMatch ? Number(cMatch[1]) : i * 0.1, abs: r.value };
        });
        if (inferredAxes > 0) {
          activeBridge?.showToast?.(
            `Note: ${inferredAxes} standard${inferredAxes === 1 ? '' : 's'} lacked conc units — placeholder X-axis used (verify)`
          );
        }
        const wl = absRows.find((r) => r.wavelengthNm !== null)?.wavelengthNm ?? null;
        activeBridge?.openModuleWithPayload?.('pchem', 'solutions', {
          kind: 'beer_lambert',
          wavelengthNm: wl,
          standards: stds,
          concUnit: 'mM',
          label: tag,
        });
      } else if (action === 'start-cam') {
        void startLiveViewfinder();
      } else if (action === 'stop-cam') {
        stopCamera();
        render();
      } else if (action === 'scan-roi') {
        void scanFromLiveViewfinder();
      } else if (action === 'native-camera-ocr') {
        void captureNativeIntentOcr();
      } else if (action === 'parse-raw') {
        handleParsedRawOcr(ui.rawOcrInput, 'manual');
        render();
      } else if (action === 'pick-cand') {
        const idx = Number(el.dataset.idx);
        const cand = ui.candidates[idx];
        if (cand) {
          applyCandidate(cand, ui.source);
          render();
        }
      } else if (action === 'fill-session') {
        ui.sessionTag = el.dataset.val || '';
        render();
      } else if (action === 'clear-form') {
        ui.value = '';
        ui.sampleLabel = '';
        ui.wavelengthNm = '';
        ui.tempC = '';
        ui.note = '';
        ui.source = 'manual';
        render();
      } else if (action === 'save-reading') {
        const val = Number(ui.value.trim());
        if (!ui.value.trim() || !Number.isFinite(val)) {
          activeBridge?.showToast?.('Enter a valid numeric reading value');
          return;
        }
        const now = Date.now();
        const wl = ui.wavelengthNm.trim() ? Number(ui.wavelengthNm.trim()) : null;
        const tc = ui.tempC.trim() ? Number(ui.tempC.trim()) : null;
        const activeExp = activeBridge?.getActiveExperiment?.() ?? null;
        const reading: LabReading = {
          id: uid(),
          value: val,
          unit: ui.unit || 'g',
          instrumentType: ui.instrumentType,
          sampleLabel: ui.sampleLabel.trim(),
          sessionTag: ui.sessionTag.trim() || activeExp?.title || 'General',
          wavelengthNm: wl !== null && Number.isFinite(wl) ? wl : null,
          tempC: tc !== null && Number.isFinite(tc) ? tc : null,
          source: ui.source,
          note: ui.note.trim(),
          experimentId: activeExp?.id ?? null,
          timestamp: now,
          updatedAt: now,
          deletedAt: null,
        };
        commitSynced((prev) => ({
          readings: [reading, ...(prev.readings || [])].slice(0, 500),
        }));
        const photoToSave = ui.attachPhoto && ui.pendingPhotoDataUrl ? ui.pendingPhotoDataUrl : null;
        const ocrSnapshot = ui.rawOcrInput;
        ui.pendingPhotoDataUrl = null;
        ui.pendingPhotoName = '';
        ui.value = '';
        ui.note = '';
        ui.source = 'manual';
        activeBridge?.showToast?.(`Logged ${reading.value} ${reading.unit}`);
        if (photoToSave && activeBridge?.saveScanPhoto) {
          void activeBridge.saveScanPhoto({
            targetType: 'reading',
            targetId: reading.id,
            source: photoToSave,
            ocrText: ocrSnapshot,
            caption: reading.sampleLabel || reading.sessionTag,
          }).then(() => refreshReadingPhotos().then(() => render())).catch((err) => {
            activeBridge?.showToast?.(err instanceof Error ? err.message : 'Photo save failed');
          });
        }
        render();
      } else if (action === 'del-reading') {
        const id = el.dataset.id;
        const now = Date.now();
        commitSynced((prev) => ({
          readings: (prev.readings || []).map((r) =>
            r.id === id ? { ...r, deletedAt: now, updatedAt: now } : r
          ),
        }));
        render();
      } else if (action === 'send-pchem') {
        const id = el.dataset.id;
        const r = (syncedState.readings || []).find((x) => x.id === id && !x.deletedAt);
        if (r && activeBridge?.openModuleWithPayload) {
          activeBridge.openModuleWithPayload('pchem', '', {
            kind: 'reading',
            value: r.value,
            unit: r.unit,
            sampleLabel: r.sampleLabel || r.sessionTag,
            instrumentType: r.instrumentType,
            tempC: r.tempC,
            wavelengthNm: r.wavelengthNm,
          });
        }
      } else if (action === 'export-md-note') {
        void exportReadings(filteredReadings, 'md', 'note', scopeLabel);
      } else if (action === 'export-md-copy') {
        void exportReadings(filteredReadings, 'md', 'copy', scopeLabel);
      } else if (action === 'export-csv-copy') {
        void exportReadings(filteredReadings, 'csv', 'copy', scopeLabel);
      } else if (action === 'export-csv-file') {
        void exportReadings(filteredReadings, 'csv', 'file', scopeLabel);
      } else if (action === 'export-md-file') {
        void exportReadings(filteredReadings, 'md', 'file', scopeLabel);
      }
    });
  });
}

/* -------------------- Standardized Stoich Module Contract -------------------- */
export function mount(container: HTMLElement, bridge: StoichHostBridge): void {
  unmount();
  activeContainer = container;
  activeBridge = bridge;
  syncedState = bridge.getModuleState?.() || { readings: [] };
  unsubscribeBridge =
    bridge.subscribe?.((next) => {
      syncedState = next || { readings: [] };
      render();
    }) ?? null;
  unsubscribePhotos =
    bridge.subscribePhotos?.(() => {
      void refreshReadingPhotos().then(() => render());
    }) ?? null;

  void refreshReadingPhotos().then(() => render());
  render();
}

export function unmount(): void {
  stopCamera();
  if (unsubscribeBridge) {
    unsubscribeBridge();
    unsubscribeBridge = null;
  }
  if (unsubscribePhotos) {
    unsubscribePhotos();
    unsubscribePhotos = null;
  }
  if (activeContainer) {
    activeContainer.innerHTML = '';
    activeContainer = null;
  }
  activeBridge = null;
}

export function setSubRoute(_subRoute: string): void {
  render();
}

if (typeof window !== 'undefined') {
  const win = window as unknown as {
    StoichModules?: Record<string, unknown>;
  };
  win.StoichModules = win.StoichModules || {};
  win.StoichModules['lab-scan'] = { mount, unmount, setSubRoute };
}
