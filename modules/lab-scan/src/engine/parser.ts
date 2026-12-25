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
