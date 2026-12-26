import './orgo.css';
import {
  ALL_MECHANISMS,
  MECHANISM_BY_ID,
  ORGO_DECKS,
} from './data/decks';
import { checkStepArrows } from './engine/validator';
import {
  applySm2Review,
  computeAutoSm2Quality,
  todayDateKey,
  updateCardProgress,
} from './engine/sm2';
import {
  describeNode,
  formatArrowLabel,
  renderMechanismSvg,
} from './svg_canvas';
import type {
  ArrowElectronCount,
  CurvedArrowSpec,
  DeckId,
  OrgoSyncedState,
  ReactionMechanism,
  Sm2CardSchedule,
  StoichHostBridge,
  StudyMode,
} from './schema';

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface TrainerState {
  view: 'decks' | 'deck_list' | 'trainer';
  selectedDeckId: DeckId | null;
  reactionId: string | null;
  mode: StudyMode;
  stepIndex: number;
  arrowType: ArrowElectronCount;
  selectedSourceId: string | null;
  drawnArrows: CurvedArrowSpec[];
  hintsRevealed: number;
  feedback: { ok: boolean; text: string } | null;
  stepPassed: boolean;

  // Metrics for SM-2 grading
  sessionStartMs: number;
  mistakes: number;
  hintsUsedTotal: number;
  stepHadMistake: boolean;
  allStepsFirstTry: boolean;

  // Watch playback
  watchPlaying: boolean;

  // Exam countdown
  examRemainingSec: number;
  examExpired: boolean;

  // Outcome prompt & SM-2 completion
  outcomeChoice: number | null;
  outcomeWrong: boolean;
  completionSaved: boolean;
  lastAutoQuality: number | null;
  lastSchedule: Sm2CardSchedule | null;
}

function createInitialTrainer(): TrainerState {
  return {
    view: 'decks',
    selectedDeckId: null,
    reactionId: null,
    mode: 'practice',
    stepIndex: 0,
    arrowType: 2,
    selectedSourceId: null,
    drawnArrows: [],
    hintsRevealed: 0,
    feedback: null,
    stepPassed: false,
    sessionStartMs: Date.now(),
    mistakes: 0,
    hintsUsedTotal: 0,
    stepHadMistake: false,
    allStepsFirstTry: true,
    watchPlaying: false,
    examRemainingSec: 90,
    examExpired: false,
    outcomeChoice: null,
    outcomeWrong: false,
    completionSaved: false,
    lastAutoQuality: null,
    lastSchedule: null,
  };
}

let activeContainer: HTMLElement | null = null;
let activeBridge: StoichHostBridge | null = null;
let unsubscribeBridge: (() => void) | null = null;
let syncedState: OrgoSyncedState = { deckProgress: {}, sm2Schedule: {} };
let st: TrainerState = createInitialTrainer();
let examTimerId: number | null = null;
let watchTimerId: number | null = null;

function clearTimers(): void {
  if (examTimerId !== null) {
    window.clearInterval(examTimerId);
    examTimerId = null;
  }
  if (watchTimerId !== null) {
    window.clearTimeout(watchTimerId);
    watchTimerId = null;
  }
}

function commitSynced(updater: (prev: OrgoSyncedState) => OrgoSyncedState): void {
  syncedState = updater(syncedState);
  activeBridge?.saveModuleState(syncedState);
}

function getDueCountForDeck(deckId: DeckId): number {
  const today = todayDateKey();
  const cards = ALL_MECHANISMS.filter((m) => m.deckId === deckId);
  return cards.filter((c) => {
    const sched = syncedState.sm2Schedule?.[c.id];
    return sched && sched.dueDate && sched.dueDate <= today;
  }).length;
}

function getAllDueMechanisms(): ReactionMechanism[] {
  const today = todayDateKey();
  return ALL_MECHANISMS.filter((c) => {
    const sched = syncedState.sm2Schedule?.[c.id];
    return sched && sched.dueDate && sched.dueDate <= today;
  });
}

function startReaction(rxnId: string, mode: StudyMode = 'practice'): void {
  const rxn = MECHANISM_BY_ID[rxnId];
  if (!rxn) return;
  clearTimers();
  st = {
    ...createInitialTrainer(),
    view: 'trainer',
    selectedDeckId: rxn.deckId,
    reactionId: rxn.id,
    mode,
    examRemainingSec: rxn.examTimeSec,
    sessionStartMs: Date.now(),
  };

  if (mode === 'exam') {
    examTimerId = window.setInterval(() => {
      if (st.view !== 'trainer' || st.mode !== 'exam' || st.completionSaved) {
        clearTimers();
        return;
      }
      st.examRemainingSec = Math.max(0, st.examRemainingSec - 1);
      if (st.examRemainingSec === 0) {
        st.examExpired = true;
        clearTimers();
      }
      const timerEl = activeContainer?.querySelector('#og-exam-timer');
      if (timerEl) {
        timerEl.textContent = `${st.examRemainingSec}s`;
      }
      if (st.examExpired) render();
    }, 1000);
  }
  render();
}

function finalizeSm2IfReady(rxn: ReactionMechanism, manualQuality?: number): void {
  if (st.mode === 'watch') return;
  const elapsedMs = Date.now() - st.sessionStartMs;
  const quality =
    manualQuality !== undefined
      ? manualQuality
      : computeAutoSm2Quality({
          mode: st.mode,
          mistakes: st.mistakes + (st.examExpired ? 2 : 0),
          hintsUsed: st.hintsUsedTotal,
          outcomeWrong: st.outcomeWrong,
          elapsedMs,
          examTimeLimitSec: rxn.examTimeSec,
        });

  const nextSched = applySm2Review(
    syncedState.sm2Schedule?.[rxn.id],
    quality,
    todayDateKey(),
    Date.now()
  );
  const nextProg =
    manualQuality === undefined
      ? updateCardProgress(
          syncedState.deckProgress?.[rxn.id],
          st.allStepsFirstTry && !st.outcomeWrong && st.hintsUsedTotal === 0,
          elapsedMs,
          Date.now()
        )
      : syncedState.deckProgress?.[rxn.id];

  commitSynced((prev) => ({
    deckProgress: nextProg
      ? { ...(prev.deckProgress || {}), [rxn.id]: nextProg }
      : prev.deckProgress || {},
    sm2Schedule: { ...(prev.sm2Schedule || {}), [rxn.id]: nextSched },
  }));

  st.completionSaved = true;
  st.lastAutoQuality = quality;
  st.lastSchedule = nextSched;
  clearTimers();
  if (manualQuality !== undefined) {
    activeBridge?.showToast?.(`SM-2 updated: next review in ${nextSched.intervalDays}d`);
  }
}

function advanceStep(rxn: ReactionMechanism): void {
  if (st.stepIndex < rxn.steps.length - 1) {
    st.stepIndex += 1;
    st.selectedSourceId = null;
    st.drawnArrows = [];
    st.hintsRevealed = 0;
    st.feedback = null;
    st.stepPassed = false;
    st.stepHadMistake = false;

    const nowStep = rxn.steps[st.stepIndex];
    if (nowStep.isFinalProduct && !rxn.outcomePrompt && !st.completionSaved) {
      finalizeSm2IfReady(rxn);
    }
    render();
  }
}

function scheduleWatchAutoAdvance(rxn: ReactionMechanism): void {
  clearTimers();
  if (!st.watchPlaying || st.mode !== 'watch') return;
  watchTimerId = window.setTimeout(() => {
    if (!st.watchPlaying || st.view !== 'trainer') return;
    if (st.stepIndex < rxn.steps.length - 1) {
      st.stepIndex += 1;
      render();
      scheduleWatchAutoAdvance(rxn);
    } else {
      st.watchPlaying = false;
      render();
    }
  }, 2200);
}

/* -------------------- Rendering Views -------------------- */
function renderDecksHub(): string {
  const totalCards = ALL_MECHANISMS.length;
  const completedCards = ALL_MECHANISMS.filter(
    (m) => (syncedState.deckProgress?.[m.id]?.completions ?? 0) > 0
  ).length;
  const dueList = getAllDueMechanisms();

  return `
    <section class="og-card">
      <div class="og-row">
        <div>
          <h3 class="og-title">Organic Mechanism Trainer</h3>
          <p class="og-sub">Tap-source → tap-target electron pushing (2e⁻ &amp; 1e⁻) · ${totalCards} canonical reactions across 6 decks.</p>
        </div>
        <span class="og-badge og-badge--ok">${completedCards}/${totalCards} practiced</span>
      </div>
      ${
        dueList.length > 0
          ? `
        <div class="og-row" style="padding:10px 12px;border-radius:12px;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);gap:8px;flex-wrap:wrap">
          <span style="font-size:12px;color:#a7f3d0"><strong>${dueList.length} mechanism${dueList.length === 1 ? '' : 's'}</strong> due for SM-2 review today</span>
          <div style="display:flex;gap:6px">
            ${activeBridge?.addProtocolTask ? `<button type="button" class="og-btn og-btn--sm" data-action="sync-due-protocol" data-count="${dueList.length}">Add to Protocol</button>` : ''}
            <button type="button" class="og-btn og-btn--primary og-btn--sm" data-action="start-rxn" data-id="${esc(dueList[0].id)}" data-mode="exam">Review Due →</button>
          </div>
        </div>
      `
          : ''
      }
      <div class="og-deck-grid">
        ${ORGO_DECKS.map((deck) => {
          const cards = ALL_MECHANISMS.filter((m) => m.deckId === deck.id);
          const done = cards.filter((c) => (syncedState.deckProgress?.[c.id]?.completions ?? 0) > 0).length;
          const due = getDueCountForDeck(deck.id);
          return `
            <button type="button" class="og-deck-btn" data-action="open-deck" data-deck="${esc(deck.id)}">
              <div class="og-row">
                <strong style="font-size:14px;color:var(--text)">${esc(deck.name)}</strong>
                <span class="og-badge ${due > 0 ? 'og-badge--warn' : 'og-badge--ok'}">${due > 0 ? `${due} due` : `${done}/${cards.length}`}</span>
              </div>
              <p class="og-sub">${esc(deck.description)}</p>
              <div class="og-row" style="font-size:11px;color:var(--text-muted)">
                <span class="og-mono">${cards.length} mechanisms</span>
                <span>Open deck →</span>
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function renderDeckList(): string {
  const deck = ORGO_DECKS.find((d) => d.id === st.selectedDeckId);
  if (!deck) return renderDecksHub();
  const cards = ALL_MECHANISMS.filter((m) => m.deckId === deck.id);
  const today = todayDateKey();

  return `
    <section class="og-card">
      <div class="og-row">
        <button type="button" class="og-btn og-btn--sm" data-action="back-decks">← All Decks</button>
        <span class="og-badge og-badge--sky">${esc(deck.shortName)} · ${cards.length} reactions</span>
      </div>
      <div>
        <h3 class="og-title">${esc(deck.name)}</h3>
        <p class="og-sub">${esc(deck.description)}</p>
      </div>
      <div style="display:grid;gap:10px">
        ${cards
          .map((rxn) => {
            const prog = syncedState.deckProgress?.[rxn.id];
            const sched = syncedState.sm2Schedule?.[rxn.id];
            const isDue = sched && sched.dueDate && sched.dueDate <= today;
            return `
              <div style="padding:12px;border-radius:12px;border:1px solid var(--border);background:var(--bg);display:grid;gap:8px">
                <div class="og-row">
                  <strong style="font-size:13px;color:var(--text)">${esc(rxn.title)}</strong>
                  <span class="og-badge ${isDue ? 'og-badge--warn' : prog?.completions ? 'og-badge--ok' : ''}">
                    ${isDue ? 'Due today' : sched?.dueDate ? `Next ${sched.dueDate}` : rxn.difficulty}
                  </span>
                </div>
                <div class="og-mono" style="font-size:11px;color:var(--emerald)">${esc(rxn.equation)}</div>
                <p class="og-sub">${esc(rxn.subtitle)}</p>
                <div class="og-toolbar">
                  <button type="button" class="og-btn og-btn--sm" data-action="start-rxn" data-id="${esc(rxn.id)}" data-mode="watch">Watch</button>
                  <button type="button" class="og-btn og-btn--sm og-btn--primary" data-action="start-rxn" data-id="${esc(rxn.id)}" data-mode="practice">Practice</button>
                  <button type="button" class="og-btn og-btn--sm" data-action="start-rxn" data-id="${esc(rxn.id)}" data-mode="exam">Exam (${rxn.examTimeSec}s)</button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

function renderTrainerView(): string {
  const rxn = st.reactionId ? MECHANISM_BY_ID[st.reactionId] : null;
  if (!rxn) return renderDecksHub();

  const step = rxn.steps[st.stepIndex];
  const isFinal = Boolean(step.isFinalProduct);
  const isWatch = st.mode === 'watch';
  const isPractice = st.mode === 'practice';
  const isExam = st.mode === 'exam';

  const displayedArrows =
    isWatch || st.stepPassed ? step.validArrows : st.drawnArrows;
  const interactive = !isWatch && !isFinal && !st.stepPassed && !st.examExpired;

  const svgHtml = renderMechanismSvg({
    step,
    arrows: displayedArrows,
    selectedSourceId: st.selectedSourceId,
    interactive,
    animateArrows: isWatch || st.stepPassed,
  });

  const interactiveStepsCount = rxn.steps.filter((s) => !s.isFinalProduct).length;

  return `
    <section class="og-card">
      <div class="og-row">
        <div class="og-row" style="gap:10px">
          <button type="button" class="og-btn og-btn--sm" data-action="back-list">← ${esc(rxn.deckId.toUpperCase())}</button>
          <div>
            <h3 class="og-title">${esc(rxn.title)}</h3>
            <div class="og-mono" style="font-size:12px;color:var(--accent);margin-top:2px">${esc(rxn.equation)}</div>
          </div>
        </div>
        <div class="og-row" style="gap:8px">
          <div class="og-mode-bar" role="tablist" aria-label="Study mode">
            <button type="button" class="og-mode-btn ${isWatch ? 'active' : ''}" data-action="switch-mode" data-mode="watch">Watch</button>
            <button type="button" class="og-mode-btn ${isPractice ? 'active' : ''}" data-action="switch-mode" data-mode="practice">Practice</button>
            <button type="button" class="og-mode-btn ${isExam ? 'active' : ''}" data-action="switch-mode" data-mode="exam">Exam</button>
          </div>
          <span class="og-mono" style="font-size:12px;color:var(--text-muted)">Step ${Math.min(st.stepIndex + 1, rxn.steps.length)}/${rxn.steps.length}</span>
          ${isExam ? `<span id="og-exam-timer" class="og-badge ${st.examRemainingSec <= 15 ? 'og-badge--warn' : 'og-badge--sky'}">${st.examRemainingSec}s</span>` : ''}
        </div>
      </div>

      <div class="og-row">
        <strong style="font-size:13px;font-weight:500;color:var(--text)">${esc(step.title)}</strong>
        ${
          isPractice && !isFinal
            ? `<span class="og-mono" style="font-size:12px;color:var(--text-muted)">${step.validArrows.length} arrow${step.validArrows.length === 1 ? '' : 's'} required</span>`
            : ''
        }
      </div>
      <p class="og-sub">${esc(step.prompt)}</p>

      ${
        interactive && st.selectedSourceId
          ? `<div class="og-banner og-banner--hint">Source selected: <strong>${esc(describeNode(step, st.selectedSourceId))}</strong> — now tap target atom, bond, or dashed guide (${st.arrowType === 1 ? '1e⁻ ⇀' : '2e⁻ →'}).</div>`
          : ''
      }

      ${svgHtml}

      ${
        isWatch
          ? `
        <div class="og-toolbar">
          <button type="button" class="og-btn og-btn--sm" data-action="watch-prev" ${st.stepIndex === 0 ? 'disabled' : ''}>← Prev</button>
          <button type="button" class="og-btn og-btn--sm og-btn--primary" data-action="watch-toggle">${st.watchPlaying ? 'Pause' : 'Play Animated'}</button>
          <button type="button" class="og-btn og-btn--sm" data-action="watch-next" ${st.stepIndex >= rxn.steps.length - 1 ? 'disabled' : ''}>Next →</button>
        </div>
        <div class="og-banner og-banner--ok">${esc(step.explanation)}</div>
      `
          : !isFinal
            ? `
        <div class="og-toolbar">
          <button type="button" class="og-btn og-btn--sm ${st.arrowType === 2 ? 'og-btn--active' : ''}" data-action="set-arrow-type" data-etype="2" ${!interactive ? 'disabled' : ''}>2e⁻ (→)</button>
          <button type="button" class="og-btn og-btn--sm ${st.arrowType === 1 ? 'og-btn--active' : ''}" data-action="set-arrow-type" data-etype="1" ${!interactive ? 'disabled' : ''}>1e⁻ (⇀)</button>
          <button type="button" class="og-btn og-btn--sm" data-action="undo-arrow" ${!interactive || st.drawnArrows.length === 0 ? 'disabled' : ''}>Undo</button>
          <button type="button" class="og-btn og-btn--sm" data-action="clear-arrows" ${!interactive || (st.drawnArrows.length === 0 && !st.selectedSourceId) ? 'disabled' : ''}>Clear</button>
          ${
            isPractice && step.hints.length > 0
              ? `<button type="button" class="og-btn og-btn--sm" data-action="show-hint" ${!interactive || st.hintsRevealed >= step.hints.length ? 'disabled' : ''}>Hint ${st.hintsRevealed}/${step.hints.length}</button>`
              : ''
          }
          ${
            !st.stepPassed
              ? `<button type="button" class="og-btn og-btn--sm og-btn--primary" style="margin-left:auto" data-action="check-step" ${!interactive || st.drawnArrows.length === 0 ? 'disabled' : ''}>Check Step</button>`
              : `<button type="button" class="og-btn og-btn--sm og-btn--primary" style="margin-left:auto" data-action="next-step">Next Step →</button>`
          }
        </div>
      `
            : ''
      }

      ${
        displayedArrows.length > 0
          ? `
        <div class="og-arrow-list">
          ${displayedArrows
            .map(
              (a, idx) => `
            <div class="og-arrow-chip">
              <span>${idx + 1}. ${esc(a.label)} <strong style="color:${a.electronCount === 1 ? 'var(--amber)' : 'var(--emerald)'}">[${a.electronCount}e⁻]</strong></span>
              ${
                interactive
                  ? `<button type="button" class="og-btn og-btn--sm" style="min-height:22px;padding:0 7px" data-action="rm-arrow" data-idx="${idx}" aria-label="Remove arrow">×</button>`
                  : ''
              }
            </div>
          `
            )
            .join('')}
        </div>
      `
          : !isFinal && !isWatch
            ? `<p class="og-sub">Tap any lone pair, bond, or atom as the electron source, then tap the target atom or dashed forming-bond guide.</p>`
            : ''
      }

      ${
        isPractice && st.hintsRevealed > 0 && !st.stepPassed && !isFinal
          ? `<div class="og-banner og-banner--hint"><strong>Hint ${st.hintsRevealed}/${step.hints.length}:</strong> ${esc(step.hints[st.hintsRevealed - 1])}</div>`
          : ''
      }

      ${
        st.examExpired && !st.stepPassed && !isFinal
          ? `<div class="og-banner og-banner--err">Time expired in Exam mode. <button type="button" class="og-btn og-btn--sm" style="margin-left:8px" data-action="switch-mode" data-mode="exam">Retry Exam</button></div>`
          : ''
      }

      ${
        st.feedback
          ? `<div class="og-banner ${st.feedback.ok ? 'og-banner--ok' : 'og-banner--err'}">${esc(st.feedback.text)}</div>`
          : ''
      }

      ${
        isFinal && rxn.outcomePrompt && !isWatch
          ? `
        <div style="display:grid;gap:8px;padding-top:6px;border-top:1px solid var(--border)">
          <strong style="font-size:13px">${esc(rxn.outcomePrompt.question)}</strong>
          ${rxn.outcomePrompt.options
            .map((opt, idx) => {
              const chosen = st.outcomeChoice === idx;
              const answered = st.outcomeChoice !== null;
              const cls = answered
                ? idx === rxn.outcomePrompt!.correctIndex
                  ? 'og-outcome-opt og-outcome-opt--correct'
                  : chosen
                    ? 'og-outcome-opt og-outcome-opt--wrong'
                    : 'og-outcome-opt'
                : 'og-outcome-opt';
              return `<button type="button" class="${cls}" data-action="pick-outcome" data-idx="${idx}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
            })
            .join('')}
          ${
            st.outcomeChoice !== null
              ? `<div class="og-banner ${st.outcomeWrong ? 'og-banner--err' : 'og-banner--ok'}">${esc(rxn.outcomePrompt.explanation)}</div>`
              : ''
          }
        </div>
      `
          : ''
      }

      ${
        isFinal && st.completionSaved && st.lastSchedule && !isWatch
          ? `
        <div class="og-banner og-banner--ok" style="display:grid;gap:8px">
          <div>
            <strong>Mechanism Complete (${interactiveStepsCount} step${interactiveStepsCount === 1 ? '' : 's'})</strong> ·
            Auto-graded SM-2 Quality <strong>${st.lastAutoQuality}/5</strong> ·
            Next review in <strong>${st.lastSchedule.intervalDays}d</strong> (${esc(st.lastSchedule.dueDate)}) ·
            EF ${st.lastSchedule.easeFactor.toFixed(2)}
          </div>
          <div class="og-toolbar">
            <span style="font-size:11px;color:var(--text-sec)">Override rating:</span>
            <button type="button" class="og-btn og-btn--sm" data-action="sm2-override" data-q="1">Again (1)</button>
            <button type="button" class="og-btn og-btn--sm" data-action="sm2-override" data-q="3">Hard (3)</button>
            <button type="button" class="og-btn og-btn--sm" data-action="sm2-override" data-q="4">Good (4)</button>
            <button type="button" class="og-btn og-btn--sm" data-action="sm2-override" data-q="5">Easy (5)</button>
          </div>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function render(): void {
  if (!activeContainer) return;
  let html = '';
  if (st.view === 'decks') html = renderDecksHub();
  else if (st.view === 'deck_list') html = renderDeckList();
  else html = renderTrainerView();

  activeContainer.innerHTML = `<div id="orgo-root">${html}</div>`;
  bindEvents(activeContainer);
}

function bindEvents(root: HTMLElement): void {
  const rxn = st.reactionId ? MECHANISM_BY_ID[st.reactionId] : null;

  // Tap-source -> tap-target SVG hit targets
  root.querySelectorAll<SVGElement>('[data-node-id]').forEach((el) => {
    el.addEventListener('click', () => {
      if (!rxn) return;
      const step = rxn.steps[st.stepIndex];
      const nodeId = el.dataset.nodeId;
      if (!nodeId || step.isFinalProduct || st.stepPassed || st.mode === 'watch') return;

      if (!st.selectedSourceId) {
        st.selectedSourceId = nodeId;
        render();
        return;
      }

      if (st.selectedSourceId === nodeId) {
        st.selectedSourceId = null;
        render();
        return;
      }

      const newArrow: CurvedArrowSpec = {
        fromId: st.selectedSourceId,
        toId: nodeId,
        electronCount: st.arrowType,
        label: formatArrowLabel(step, st.selectedSourceId, nodeId, st.arrowType),
      };
      const dup = st.drawnArrows.some(
        (a) =>
          a.fromId === newArrow.fromId &&
          a.toId === newArrow.toId &&
          a.electronCount === newArrow.electronCount
      );
      if (!dup) {
        st.drawnArrows.push(newArrow);
      }
      st.selectedSourceId = null;
      st.feedback = null;
      render();
    });
  });

  root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    el.addEventListener('click', () => {
      const action = el.dataset.action;
      if (action === 'open-deck') {
        clearTimers();
        st.selectedDeckId = el.dataset.deck as DeckId;
        st.view = 'deck_list';
        render();
      } else if (action === 'back-decks') {
        clearTimers();
        st.view = 'decks';
        render();
      } else if (action === 'back-list') {
        clearTimers();
        st.view = 'deck_list';
        render();
      } else if (action === 'start-rxn') {
        const id = el.dataset.id;
        const mode = (el.dataset.mode as StudyMode) || 'practice';
        if (id) startReaction(id, mode);
      } else if (action === 'switch-mode' && rxn) {
        startReaction(rxn.id, (el.dataset.mode as StudyMode) || 'practice');
      } else if (action === 'set-arrow-type') {
        st.arrowType = Number(el.dataset.etype) === 1 ? 1 : 2;
        render();
      } else if (action === 'undo-arrow') {
        st.drawnArrows.pop();
        st.feedback = null;
        render();
      } else if (action === 'clear-arrows') {
        st.drawnArrows = [];
        st.selectedSourceId = null;
        st.feedback = null;
        render();
      } else if (action === 'rm-arrow') {
        const idx = Number(el.dataset.idx);
        if (Number.isInteger(idx)) {
          st.drawnArrows.splice(idx, 1);
          st.feedback = null;
          render();
        }
      } else if (action === 'show-hint' && rxn) {
        const step = rxn.steps[st.stepIndex];
        if (st.hintsRevealed < step.hints.length) {
          st.hintsRevealed += 1;
          st.hintsUsedTotal += 1;
          render();
        }
      } else if (action === 'check-step' && rxn) {
        const step = rxn.steps[st.stepIndex];
        const res = checkStepArrows(step, st.drawnArrows);
        if (res.correct) {
          st.stepPassed = true;
          st.feedback = { ok: true, text: res.feedback };
        } else {
          st.mistakes += 1;
          st.stepHadMistake = true;
          st.allStepsFirstTry = false;
          st.feedback = { ok: false, text: res.feedback };
        }
        render();
      } else if (action === 'next-step' && rxn) {
        advanceStep(rxn);
      } else if (action === 'watch-prev' && rxn) {
        st.watchPlaying = false;
        clearTimers();
        st.stepIndex = Math.max(0, st.stepIndex - 1);
        render();
      } else if (action === 'watch-next' && rxn) {
        st.watchPlaying = false;
        clearTimers();
        st.stepIndex = Math.min(rxn.steps.length - 1, st.stepIndex + 1);
        render();
      } else if (action === 'watch-toggle' && rxn) {
        st.watchPlaying = !st.watchPlaying;
        if (st.watchPlaying) {
          if (st.stepIndex >= rxn.steps.length - 1) st.stepIndex = 0;
          scheduleWatchAutoAdvance(rxn);
        } else {
          clearTimers();
        }
        render();
      } else if (action === 'pick-outcome' && rxn?.outcomePrompt) {
        const idx = Number(el.dataset.idx);
        st.outcomeChoice = idx;
        st.outcomeWrong = idx !== rxn.outcomePrompt.correctIndex;
        if (!st.completionSaved) {
          finalizeSm2IfReady(rxn);
        }
        render();
      } else if (action === 'sync-due-protocol') {
        const count = Number(el.dataset.count) || getAllDueMechanisms().length;
        if (count > 0 && activeBridge?.addProtocolTask) {
          activeBridge.addProtocolTask(`Review ${count} due Orgo SM-2 mechanism${count === 1 ? '' : 's'}`);
        }
      } else if (action === 'sm2-override' && rxn) {
        const q = Number(el.dataset.q);
        if (Number.isFinite(q)) {
          finalizeSm2IfReady(rxn, q);
          render();
        }
      }
    });
  });
}

/* -------------------- Standardized Stoich Module Contract -------------------- */
export function mount(container: HTMLElement, bridge: StoichHostBridge): void {
  unmount();
  activeContainer = container;
  activeBridge = bridge;
  syncedState = bridge.getModuleState?.() || { deckProgress: {}, sm2Schedule: {} };
  unsubscribeBridge =
    bridge.subscribe?.((next) => {
      syncedState = next || { deckProgress: {}, sm2Schedule: {} };
      if (st.view !== 'trainer') render();
    }) ?? null;

  render();
}

export function unmount(): void {
  clearTimers();
  if (unsubscribeBridge) {
    unsubscribeBridge();
    unsubscribeBridge = null;
  }
  if (activeContainer) {
    activeContainer.innerHTML = '';
    activeContainer = null;
  }
  activeBridge = null;
}

export function setSubRoute(subRoute: string): void {
  if (subRoute && MECHANISM_BY_ID[subRoute]) {
    startReaction(subRoute, 'practice');
  } else if (ORGO_DECKS.some((d) => d.id === subRoute)) {
    st = { ...createInitialTrainer(), view: 'deck_list', selectedDeckId: subRoute as DeckId };
    render();
  }
}

export function receiveTransfer(payload: unknown): void {
  if (!payload || typeof payload !== 'object') return;
  const p = payload as { deckId?: string; reactionId?: string };
  if (p.reactionId && MECHANISM_BY_ID[p.reactionId]) {
    startReaction(p.reactionId, 'practice');
  } else if (p.deckId && ORGO_DECKS.some((d) => d.id === p.deckId)) {
    clearTimers();
    st = { ...createInitialTrainer(), view: 'deck_list', selectedDeckId: p.deckId as DeckId };
    render();
  }
}

if (typeof window !== 'undefined') {
  const win = window as unknown as {
    StoichModules?: Record<string, unknown>;
  };
  win.StoichModules = win.StoichModules || {};
  win.StoichModules.orgo = { mount, unmount, setSubRoute, receiveTransfer };
}
