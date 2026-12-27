import type { InstrumentType } from '../types';

export interface ParsedReadingCandidate {
  value: number;
  unit: string;
  instrumentType: InstrumentType;
  wavelengthNm: number | null;
  tempC: number | null;
  matchedText: string;
  confidence: number; // 0..1
}

export interface OcrParseResult {
  sanitizedText: string;
  candidates: ParsedReadingCandidate[];
  best: ParsedReadingCandidate | null;
}

const BEZEL_NOISE_WORDS =
  /\b(?:TARE|CAL|HOLD|MODE|MAX|MIN|NET|GROSS|STABLE|AUTO|ZERO|UNIT|PRINT|ATC|READY|RANGE|ESC|MENU|ENTER)\b/gi;

/**
 * Fix classic 7-segment LCD OCR glyph confusions inside numeric-looking tokens
 * (e.g., "O.428 g" -> "0.428 g", "7.4l pH" -> "7.41 pH", "S40 nm" -> "540 nm", "B.25 mg" -> "8.25 mg")
 * without corrupting alphabetic unit tokens like "mg", "pH", "mV", "Abs", "nm".
 */
export function sanitizeSevenSegmentText(raw: string): string {
  const withoutNoise = String(raw ?? '')
    .replace(/\r/g, '\n')
    .replace(BEZEL_NOISE_WORDS, ' ')
    .replace(/[−–—]/g, '-');

  // Process token-by-token so alphabetic units remain intact
  return withoutNoise
    .split(/(\s+)/)
    .map((tok) => {
      if (!tok || /^\s+$/.test(tok)) return tok;

      // Preserve known pure unit tokens
      if (/^(?:pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)$/i.test(tok)) {
        return tok;
      }

      // Split off known trailing unit glued to a number (e.g., "O.42Bg" or "7.4lpH" or "S40nm")
      const glued = tok.match(
        /^([+-]?[0-9OoDlI|SsBZ.,]+)(pH|mV|mg|ug|µg|kg|g|mL|uL|µL|L|Abs|AU|OD|nm|%T|°C|C|K)?$/i
      );
      if (glued) {
        const numPart = glued[1];
        const unitPart = glued[2] ?? '';
        // Only apply 7-segment substitution if the numeric part has at least one digit OR decimal dot/comma
        if (/[0-9.,]/.test(numPart)) {
          const fixedNum = numPart
            .replace(/[OoD]/g, '0')
            .replace(/[lI|]/g, '1')
            .replace(/[Ss]/g, '5')
            .replace(/B/g, '8')
            .replace(/Z/g, '2')
            .replace(/,/g, '.');
          return unitPart ? `${fixedNum} ${unitPart}` : fixedNum;
        }
      }

      // Handle prefix pH glued to digits (e.g., "pH7.4l" -> "pH 7.41")
      const phPrefix = tok.match(/^pH([+-]?[0-9OoDlI|SsBZ.,]+)$/i);
      if (phPrefix) {
        const fixedNum = phPrefix[1]
          .replace(/[OoD]/g, '0')
          .replace(/[lI|]/g, '1')
          .replace(/[Ss]/g, '5')
          .replace(/B/g, '8')
          .replace(/Z/g, '2')
          .replace(/,/g, '.');
        return `pH ${fixedNum}`;
      }

      return tok;
    })
    .join('')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

interface UnitSpec {
  canonical: string;
  instrument: InstrumentType;
  minReasonable: number;
  maxReasonable: number;
}

const UNIT_MAP: Record<string, UnitSpec> = {
  g: { canonical: 'g', instrument: 'balance', minReasonable: 0, maxReasonable: 50000 },
  mg: { canonical: 'mg', instrument: 'balance', minReasonable: 0, maxReasonable: 1000000 },
  ug: { canonical: 'µg', instrument: 'balance', minReasonable: 0, maxReasonable: 1000000 },
  'µg': { canonical: 'µg', instrument: 'balance', minReasonable: 0, maxReasonable: 1000000 },
  kg: { canonical: 'kg', instrument: 'balance', minReasonable: 0, maxReasonable: 500 },
  ph: { canonical: 'pH', instrument: 'ph_meter', minReasonable: 0, maxReasonable: 14 },
  mv: { canonical: 'mV', instrument: 'ph_meter', minReasonable: -2000, maxReasonable: 2000 },
  abs: { canonical: 'Abs', instrument: 'spec', minReasonable: -0.5, maxReasonable: 5.0 },
  au: { canonical: 'Abs', instrument: 'spec', minReasonable: -0.5, maxReasonable: 5.0 },
  od: { canonical: 'Abs', instrument: 'spec', minReasonable: -0.5, maxReasonable: 5.0 },
  '%t': { canonical: '%T', instrument: 'spec', minReasonable: 0, maxReasonable: 100 },
  nm: { canonical: 'nm', instrument: 'spec', minReasonable: 180, maxReasonable: 1200 },
  '°c': { canonical: '°C', instrument: 'thermometer', minReasonable: -200, maxReasonable: 500 },
  c: { canonical: '°C', instrument: 'thermometer', minReasonable: -200, maxReasonable: 500 },
  k: { canonical: 'K', instrument: 'thermometer', minReasonable: 0, maxReasonable: 1000 },
  ml: { canonical: 'mL', instrument: 'burette', minReasonable: 0, maxReasonable: 10000 },
  ul: { canonical: 'µL', instrument: 'burette', minReasonable: 0, maxReasonable: 10000 },
  'µl': { canonical: 'µL', instrument: 'burette', minReasonable: 0, maxReasonable: 10000 },
  l: { canonical: 'L', instrument: 'burette', minReasonable: 0, maxReasonable: 1000 },
};

/**
 * Extract instrument-validated numeric readings from raw OCR text.
 * Automatically attaches auxiliary wavelength (nm) to Absorbance readings
 * and auxiliary temperature (°C) to pH/mV readings when both appear on the display.
 */
export function parseInstrumentOcrText(rawText: string): OcrParseResult {
  const sanitizedText = sanitizeSevenSegmentText(rawText);
  const candidates: ParsedReadingCandidate[] = [];

  // Pre-scan auxiliary temperature & wavelength for dual-readout displays
  let auxTempC: number | null = null;
  const tempMatch = sanitizedText.match(/([+-]?\d+(?:\.\d+)?)\s*°\s*C\b/i);
  if (tempMatch) {
    const tv = Number(tempMatch[1]);
    if (Number.isFinite(tv) && tv >= -50 && tv <= 200) auxTempC = tv;
  }

  let auxWavelengthNm: number | null = null;
  const nmMatch = sanitizedText.match(/(\d+(?:\.\d+)?)\s*nm\b/i);
  if (nmMatch) {
    const wv = Number(nmMatch[1]);
    if (Number.isFinite(wv) && wv >= 180 && wv <= 1200) auxWavelengthNm = wv;
  }

  // 1. Prefix pH pattern: "pH 7.42" or "pH: 7.42"
  const phPrefixRegex = /\bpH\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;
  for (const m of sanitizedText.matchAll(phPrefixRegex)) {
    const val = Number(m[1]);
    if (!Number.isFinite(val)) continue;
    const inRange = val >= 0 && val <= 14;
    candidates.push({
      value: val,
      unit: 'pH',
      instrumentType: 'ph_meter',
      wavelengthNm: null,
      tempC: auxTempC,
      matchedText: m[0].trim(),
      confidence: inRange ? 0.96 : 0.45,
    });
  }

  // 2. Prefix Abs/OD pattern: "Abs 0.384" or "OD: 0.412"
  const absPrefixRegex = /\b(?:Abs|AU|OD)\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/gi;
  for (const m of sanitizedText.matchAll(absPrefixRegex)) {
    const val = Number(m[1]);
    if (!Number.isFinite(val)) continue;
    const inRange = val >= -0.5 && val <= 5.0;
    candidates.push({
      value: val,
      unit: 'Abs',
      instrumentType: 'spec',
      wavelengthNm: auxWavelengthNm,
      tempC: null,
      matchedText: m[0].trim(),
      confidence: inRange ? 0.94 : 0.45,
    });
  }

  // 3. Suffix unit pattern: "0.4281 g", "7.42 pH", "0.384 Abs", "24.8 °C", "12.45 mL"
  const suffixRegex =
    /([+-]?\d+(?:\.\d+)?)\s*(mg|ug|µg|kg|g|pH|mV|Abs|AU|OD|%T|nm|°C|mL|uL|µL|L|K)\b/gi;
  for (const m of sanitizedText.matchAll(suffixRegex)) {
    const val = Number(m[1]);
    if (!Number.isFinite(val)) continue;
    const rawUnit = m[2].toLowerCase();
    const spec = UNIT_MAP[rawUnit];
    if (!spec) continue;
    const inRange = val >= spec.minReasonable && val <= spec.maxReasonable;

    // Lower priority for auxiliary-only nm/°C when a primary Abs or pH reading is also present
    let conf = inRange ? 0.92 : 0.4;
    if (spec.canonical === 'nm' && /\b(?:Abs|AU|OD)\b/i.test(sanitizedText)) {
      conf = 0.65;
    }
    if (spec.canonical === '°C' && /\bpH\b/i.test(sanitizedText)) {
      conf = 0.65;
    }

    candidates.push({
      value: val,
      unit: spec.canonical,
      instrumentType: spec.instrument,
      wavelengthNm: spec.canonical === 'Abs' ? auxWavelengthNm : null,
      tempC: spec.instrument === 'ph_meter' ? auxTempC : null,
      matchedText: m[0].trim(),
      confidence: conf,
    });
  }

  // 4. Fallback bare number if no unit was recognized on the LCD
  if (candidates.length === 0) {
    const bareRegex = /([+-]?\d+\.\d+|\d+)/g;
    for (const m of sanitizedText.matchAll(bareRegex)) {
      const val = Number(m[1]);
      if (!Number.isFinite(val)) continue;
      candidates.push({
        value: val,
        unit: 'g',
        instrumentType: 'balance',
        wavelengthNm: null,
        tempC: null,
        matchedText: m[0],
        confidence: m[0].includes('.') ? 0.55 : 0.35,
      });
    }
  }

  // Deduplicate by (value, unit) keeping highest confidence
  const dedupMap = new Map<string, ParsedReadingCandidate>();
  for (const cand of candidates) {
    const key = `${cand.value}|${cand.unit}`;
    const prev = dedupMap.get(key);
    if (!prev || cand.confidence > prev.confidence) {
      dedupMap.set(key, cand);
    }
  }

  const sorted = Array.from(dedupMap.values()).sort(
    (a, b) => b.confidence - a.confidence
  );

  return {
    sanitizedText,
    candidates: sorted,
    best: sorted[0] ?? null,
  };
}

/* -------------------- Multi-line Lab Note Action Parser -------------------- */
export type LabNoteAction =
  | {
      kind: 'buffer';
      label: string;
      summary: string;
      pH: number | null;
      pKa: number | null;
      baseConc: number | null;
      acidConc: number | null;
      concUnit: 'uM' | 'mM' | 'M';
      tempC: number | null;
      matchedBufferName: string | null;
    }
  | {
      kind: 'titration';
      label: string;
      summary: string;
      points: Array<{ volumeMl: number; pH: number }>;
      tempC: number | null;
    }
  | {
      kind: 'beer_lambert';
      label: string;
      summary: string;
      wavelengthNm: number | null;
      standards: Array<{ conc: number; abs: number }>;
      concUnit: string;
      unknownAbs: number | null;
    }
  | {
      kind: 'molarity';
      label: string;
      summary: string;
      mass: number | null;
      massUnit: 'ug' | 'mg' | 'g' | 'kg';
      volume: number | null;
      volumeUnit: 'uL' | 'mL' | 'L';
      formula: string;
    }
  | {
      kind: 'dilution';
      label: string;
      summary: string;
      c1: number | null;
      c1Unit: 'uM' | 'mM' | 'M';
      v1: number | null;
      v1Unit: 'uL' | 'mL' | 'L';
      c2: number | null;
      c2Unit: 'uM' | 'mM' | 'M';
      v2: number | null;
      v2Unit: 'uL' | 'mL' | 'L';
    }
  | {
      kind: 'formula';
      label: string;
      summary: string;
      formula: string;
    }
  | {
      kind: 'equation';
      label: string;
      summary: string;
      equation: string;
    }
  | {
      kind: 'timer';
      label: string;
      summary: string;
      durationMin: number;
      task: string;
    }
  | {
      kind: 'task';
      label: string;
      summary: string;
      text: string;
    }
  | {
      kind: 'orgo';
      label: string;
      summary: string;
      deckId: 'sn2' | 'sn1' | 'e2' | 'e1' | 'addition' | 'eas';
      query: string;
    };

export interface LabNoteParseResult {
  rawText: string;
  actions: LabNoteAction[];
}

const KNOWN_BUFFERS: Array<{ match: RegExp; name: string; pKa: number }> = [
  { match: /\b(?:h3po4|phosphat(?:e|e\s*1))\b/i, name: 'Phosphate (pKa1)', pKa: 2.15 },
  { match: /\b(?:citrat(?:e)?)\b/i, name: 'Citrate (pKa2)', pKa: 4.76 },
  { match: /\b(?:formate|hcooh|formic)\b/i, name: 'Formate', pKa: 3.75 },
  { match: /\b(?:acetate|acetic|ch3cooh|naoac|hoac)\b/i, name: 'Acetate', pKa: 4.76 },
  { match: /\bmes\b/i, name: 'MES', pKa: 6.15 },
  { match: /\b(?:bicarbonate|h2co3|hco3)\b/i, name: 'Bicarbonate (pKa1)', pKa: 6.35 },
  { match: /\b(?:pbs|h2po4|hpo4|phosphate)\b/i, name: 'Phosphate (pKa2)', pKa: 7.2 },
  { match: /\bmops\b/i, name: 'MOPS', pKa: 7.2 },
  { match: /\bhepes\b/i, name: 'HEPES', pKa: 7.55 },
  { match: /\btris\b/i, name: 'Tris', pKa: 8.07 },
  { match: /\bborate\b/i, name: 'Borate', pKa: 9.24 },
  { match: /\b(?:ammonium|nh4)\b/i, name: 'Ammonium', pKa: 9.25 },
  { match: /\bcarbonate\b/i, name: 'Carbonate (pKa2)', pKa: 10.33 },
];

const ORGO_KEYWORDS: Array<{
  match: RegExp;
  deckId: 'sn2' | 'sn1' | 'e2' | 'e1' | 'addition' | 'eas';
  label: string;
}> = [
  { match: /\b(?:sn2|williamson|nacn|nal|backside)\b/i, deckId: 'sn2', label: 'SN2 Mechanisms' },
  { match: /\b(?:sn1|solvolysis|carbocation)\b/i, deckId: 'sn1', label: 'SN1 Mechanisms' },
  { match: /\b(?:e2|t-?buok|zaitsev|hofmann|dehydrohalogenation)\b/i, deckId: 'e2', label: 'E2 Elimination' },
  { match: /\b(?:e1|dehydration)\b/i, deckId: 'e1', label: 'E1 Elimination' },
  { match: /\b(?:markovnikov|roor|peroxide|hbr|br2|alkene\s+add)\b/i, deckId: 'addition', label: 'Alkene Addition' },
  { match: /\b(?:eas|friedel|nitration|bromination|benzene|hno3)\b/i, deckId: 'eas', label: 'EAS Aromatic' },
];

function normConcUnit(raw: string): 'uM' | 'mM' | 'M' {
  const low = raw.toLowerCase();
  if (low === 'um' || low === 'µm') return 'uM';
  if (low === 'mm') return 'mM';
  return 'M';
}

function normVolUnit(raw: string): 'uL' | 'mL' | 'L' {
  const low = raw.toLowerCase();
  if (low === 'ul' || low === 'µl') return 'uL';
  if (low === 'ml') return 'mL';
  return 'L';
}

function normMassUnit(raw: string): 'ug' | 'mg' | 'g' | 'kg' {
  const low = raw.toLowerCase();
  if (low === 'ug' || low === 'µg') return 'ug';
  if (low === 'mg') return 'mg';
  if (low === 'kg') return 'kg';
  return 'g';
}

/**
 * Parse multi-line lab notes, whiteboard OCR, or pasted text into structured
 * cross-module chemistry actions (PChem Buffer/pH, Titration, Beer-Lambert,
 * Molarity, Dilution, Formula, Equation, Timers, Tasks, and Orgo links).
 */
export function parseLabNoteText(rawText: string): LabNoteParseResult {
  const text = String(rawText ?? '').slice(0, 8000).replace(/\r/g, '\n');
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 200);
  const actions: LabNoteAction[] = [];

  // Shared auxiliary temperature & wavelength
  const tempMatch = text.match(/([+-]?\d+(?:\.\d+)?)[ \t]*°[ \t]*C\b/i);
  const auxTempC = tempMatch ? Number(tempMatch[1]) : null;
  const wlMatch = text.match(/(\d{3,4}(?:\.\d+)?)[ \t]*nm\b/i);
  const auxWavelengthNm =
    wlMatch && Number(wlMatch[1]) >= 180 && Number(wlMatch[1]) <= 1200
      ? Number(wlMatch[1])
      : null;

  // 1. Titration volume/pH series (e.g., "12.5 mL  4.76", "25.0 mL: pH 8.72", "12.5, 4.76")
  const titrationPts: Array<{ volumeMl: number; pH: number }> = [];
  for (const line of lines) {
    const m = line.match(
      /^(\d+(?:\.\d+)?)[ \t]*mL(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:pH[ \t]*[:=]?[ \t]*)?(\d+(?:\.\d+)?)(?:[ \t]*pH)?\b/i
    );
    if (m) {
      const vol = Number(m[1]);
      const ph = Number(m[2]);
      if (Number.isFinite(vol) && vol >= 0 && vol <= 5000 && Number.isFinite(ph) && ph >= 0 && ph <= 14) {
        titrationPts.push({ volumeMl: vol, pH: ph });
      }
    }
  }
  if (titrationPts.length >= 2) {
    actions.push({
      kind: 'titration',
      label: `Plot Titration (${titrationPts.length} pts)`,
      summary: `${titrationPts[0].volumeMl}–${titrationPts[titrationPts.length - 1].volumeMl} mL · Find V_eq & pKa`,
      points: titrationPts,
      tempC: auxTempC,
    });
  }

  // 2. Beer-Lambert series (e.g., "0.20 mM -> 0.412 Abs", "0.10 M  0.145 Abs", "unknown 0.289 Abs")
  const blStandards: Array<{ conc: number; abs: number }> = [];
  let blConcUnit = 'mM';
  let blUnknownAbs: number | null = null;
  for (const line of lines) {
    const unk = line.match(/\b(?:unk|unknown|sample)\b[^\d+\-\n]{0,32}([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i);
    if (unk && Number.isFinite(Number(unk[1]))) {
      blUnknownAbs = Number(unk[1]);
      continue;
    }
    const m = line.match(
      /(\d+(?:\.\d+)?)[ \t]*(uM|µM|mM|M)(?:[ \t]*[:;,=\-–—→][ \t]*|[ \t]+)(?:Abs[ \t]*[:=]?[ \t]*)?([+-]?\d+(?:\.\d+)?)[ \t]*(?:Abs|AU|OD)\b/i
    );
    if (m) {
      const conc = Number(m[1]);
      const abs = Number(m[3]);
      if (Number.isFinite(conc) && conc >= 0 && Number.isFinite(abs) && abs >= -0.5 && abs <= 5) {
        blConcUnit = normConcUnit(m[2]);
        blStandards.push({ conc, abs });
      }
    }
  }
  if (blStandards.length >= 2) {
    actions.push({
      kind: 'beer_lambert',
      label: `Beer-Lambert Fit (${blStandards.length} stds${auxWavelengthNm ? ` · ${auxWavelengthNm} nm` : ''})`,
      summary: `OLS slope ε·b & R²${blUnknownAbs !== null ? ` · Solve unknown (${blUnknownAbs} Abs)` : ''}`,
      wavelengthNm: auxWavelengthNm,
      standards: blStandards,
      concUnit: blConcUnit,
      unknownAbs: blUnknownAbs,
    });
  }

  // 3. Buffer / pH block
  const phMatch =
    text.match(/\bpH\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i) ??
    text.match(/(\d+(?:\.\d+)?)\s*pH\b/i);
  const pkaMatch = text.match(/\bpKa\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)\b/i);
  const matchedBuf = KNOWN_BUFFERS.find((b) => b.match.test(text)) ?? null;
  const concMatches = Array.from(
    text.matchAll(/(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b/g)
  );
  if (phMatch || pkaMatch || matchedBuf) {
    const pHVal = phMatch ? Number(phMatch[1]) : null;
    const validPh = pHVal !== null && pHVal >= 0 && pHVal <= 14 ? pHVal : null;
    const pKaVal = pkaMatch ? Number(pkaMatch[1]) : matchedBuf?.pKa ?? null;
    const acidConc = concMatches[0] ? Number(concMatches[0][1]) : null;
    const baseConc = concMatches[1] ? Number(concMatches[1][1]) : null;
    const concUnit = concMatches[0] ? normConcUnit(concMatches[0][2]) : 'M';
    if (validPh !== null || pKaVal !== null) {
      const parts: string[] = [];
      if (validPh !== null) parts.push(`pH ${validPh}`);
      if (pKaVal !== null) parts.push(`pKa ${pKaVal}`);
      if (matchedBuf) parts.push(matchedBuf.name);
      if (acidConc !== null && baseConc !== null) parts.push(`${acidConc}/${baseConc} ${concUnit}`);
      if (auxTempC !== null) parts.push(`${auxTempC} °C`);
      actions.push({
        kind: 'buffer',
        label: `Buffer / pH (${validPh !== null ? `pH ${validPh}` : matchedBuf?.name ?? `pKa ${pKaVal}`})`,
        summary: parts.join(' · '),
        pH: validPh,
        pKa: pKaVal,
        baseConc,
        acidConc,
        concUnit,
        tempC: auxTempC,
        matchedBufferName: matchedBuf?.name ?? null,
      });
    }
  }

  // 4. Dilution line (e.g., "10 mL of 2.0 M HCl -> 100 mL" or "2.0 M -> 0.25 M in 500 mL")
  const dilMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\s+(?:of\s+)?(\d+(?:\.\d+)?)\s*(uM|µM|mM|M)\b[^.\n]{0,40}?(?:->|→|to|in)\s*(\d+(?:\.\d+)?)\s*(uL|µL|mL|L)\b/i
  );
  if (dilMatch) {
    actions.push({
      kind: 'dilution',
      label: 'Dilution (C1V1 = C2V2)',
      summary: `${dilMatch[1]} ${normVolUnit(dilMatch[2])} of ${dilMatch[3]} ${normConcUnit(dilMatch[4])} → ${dilMatch[5]} ${normVolUnit(dilMatch[6])}`,
      v1: Number(dilMatch[1]),
      v1Unit: normVolUnit(dilMatch[2]),
      c1: Number(dilMatch[3]),
      c1Unit: normConcUnit(dilMatch[4]),
      v2: Number(dilMatch[5]),
      v2Unit: normVolUnit(dilMatch[6]),
      c2: null,
      c2Unit: normConcUnit(dilMatch[4]),
    });
  }

  // 5. Molarity prep line (e.g., "1.245 g NaCl in 250 mL")
  const molMatch = text.match(
    /(\d+(?:\.\d+)?)[ \t]*(ug|µg|mg|kg|g)(?:[ \t]+of)?(?:[ \t]+([A-Z][A-Za-z0-9()[\]·.]{0,39}))?[ \t]+(?:in|to)[ \t]+(\d+(?:\.\d+)?)[ \t]*(uL|µL|mL|L)\b/
  );
  if (molMatch) {
    const formula = (molMatch[3] || '').trim();
    actions.push({
      kind: 'molarity',
      label: `Molarity (${molMatch[1]} ${normMassUnit(molMatch[2])}${formula ? ` ${formula}` : ''})`,
      summary: `in ${molMatch[4]} ${normVolUnit(molMatch[5])}${formula ? ' · Auto MW' : ''}`,
      mass: Number(molMatch[1]),
      massUnit: normMassUnit(molMatch[2]),
      volume: Number(molMatch[4]),
      volumeUnit: normVolUnit(molMatch[5]),
      formula,
    });
  }

  // 6. Chemical equation (e.g., "H2 + O2 -> H2O")
  for (const line of lines) {
    if (/(?:->|→|⇌)/.test(line) && /[A-Z][a-z]?\d*/.test(line) && !/\bmL\b|\bAbs\b|\bM\b\s*->/i.test(line)) {
      const cleanedEq = line.replace(/^eq(?:uation)?\s*[:=]\s*/i, '').trim();
      if (cleanedEq.includes('+') || /\d/.test(cleanedEq)) {
        actions.push({
          kind: 'equation',
          label: 'Balance Equation',
          summary: cleanedEq.slice(0, 72),
          equation: cleanedEq.replace(/→/g, '->'),
        });
        break;
      }
    }
  }

  // 7. Standalone chemical formulas (up to 2)
  const seenFormulas = new Set<string>();
  const formulaRegex = /\b((?:[A-Z][a-z]?\d*){2,}(?:[·.]\d*H2O)?|[A-Z][a-z]?\((?:[A-Z][a-z]?\d*)+\)\d+)\b/g;
  for (const m of text.matchAll(formulaRegex)) {
    const f = m[1];
    if (/^(?:PH|OD|AU|AT|IN|TO|IF|ON|OK|NO|ID|SD|MW|UV|IR|GC|LC|MS|NMR|TLC|PCR|PBS|MES|MOPS|Tris|HEPES|EDTA|DMSO|EtOAc|EtOH|MeOH|SN|EA|RSD|ATC|MAX|MIN|CAL|HOLD|MODE|AUTO|ZERO|UNIT|H2O2)$/i.test(f)) {
      if (f !== 'H2O2') continue;
    }
    if (seenFormulas.has(f)) continue;
    seenFormulas.add(f);
    actions.push({
      kind: 'formula',
      label: `Molar Mass · ${f}`,
      summary: 'Parse formula & elemental composition',
      formula: f,
    });
    if (seenFormulas.size >= 2) break;
  }

  // 8. Timer durations (e.g., "incubate 15 min", "stir for 30 min", "reflux 2 h")
  const timerMatch = text.match(
    /(?:(?:stir|heat|reflux|incubate|cool|wait|dry|centrifuge|shake|hold|mix)\s+(?:for\s+)?)?(\d{1,3})\s*(min(?:ute)?s?|hrs?|hours?)\b/i
  );
  if (timerMatch) {
    const qty = Number(timerMatch[1]);
    const isHr = /^h/i.test(timerMatch[2]);
    const durationMin = Math.min(240, Math.max(1, isHr ? qty * 60 : qty));
    actions.push({
      kind: 'timer',
      label: `Start ${durationMin}m Lab Timer`,
      summary: timerMatch[0].trim().slice(0, 64),
      durationMin,
      task: timerMatch[0].trim().slice(0, 64),
    });
  }

  // 9. Actionable TODO lines
  for (const line of lines) {
    const todo = line.match(/^(?:TODO|TASK|ACTION|\[\s*\])\s*[:\-]?\s*(.+)$/i);
    if (todo && todo[1].trim()) {
      const taskText = todo[1].trim().slice(0, 120);
      actions.push({
        kind: 'task',
        label: 'Add to Protocol Tasks',
        summary: taskText,
        text: taskText,
      });
      if (actions.filter((a) => a.kind === 'task').length >= 3) break;
    }
  }

  // 10. Orgo mechanism deck hints
  for (const rule of ORGO_KEYWORDS) {
    if (rule.match.test(text)) {
      actions.push({
        kind: 'orgo',
        label: `Drill ${rule.label}`,
        summary: 'Open matching reaction deck in Organic Mechanisms',
        deckId: rule.deckId,
        query: text.slice(0, 60),
      });
      break;
    }
  }

  return { rawText: text, actions };
}
