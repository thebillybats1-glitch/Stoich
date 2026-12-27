import { ELEMENTS_BY_SYMBOL } from '../data/elements';

export interface ElementBreakdown {
  symbol: string;
  name: string;
  count: number;
  massContribution: number;
  massPercent: number;
}

export interface ParsedFormula {
  input: string;
  normalized: string;
  counts: Record<string, number>;
  molarMass: number;
  breakdown: ElementBreakdown[];
}

const MAX_FORMULA_LEN = 256;
const MAX_BRACKET_DEPTH = 16;
const MAX_SEGMENTS = 12;
const MAX_ATOM_COUNT = 1e6;

const MATCHING_CLOSE: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
};

const CLOSE_SET = new Set([')', ']', '}']);

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

function normalizeInput(raw: string): string {
  let s = raw.trim();
  // Convert Unicode subscript digits to ASCII digits
  s = s.replace(/[₀-₉]/g, (ch) => SUBSCRIPT_MAP[ch] ?? ch);
  // Strip optional ionic charge suffixes: ^2-, ^{2-}, 2+, ³⁺, +, -
  s = s.replace(/\^\{?[0-9]*[+-]\}?$/u, '');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]$/u, '');
  s = s.replace(/[+-]$/u, '');
  return s.replace(/\s+/g, '');
}

/**
 * Split a formula into hydrate / adduct segments on `·`, `•`, `*`,
 * or `.` when NOT part of a decimal number (e.g. CuSO4.5H2O splits, Fe0.95O does not).
 */
function splitHydrateSegments(str: string): string[] {
  const segments: string[] = [];
  let start = 0;
  let depth = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch in MATCHING_CLOSE) {
      depth++;
    } else if (CLOSE_SET.has(ch)) {
      depth = Math.max(0, depth - 1);
    } else if (depth === 0) {
      if (ch === '·' || ch === '•' || ch === '*') {
        segments.push(str.slice(start, i));
        start = i + 1;
      } else if (ch === '.') {
        const prev = i > 0 ? str[i - 1] : '';
        const next = i + 1 < str.length ? str[i + 1] : '';
        const afterDot = str.slice(i + 1);
        // Split on "." as a hydrate/adduct separator unless it's a decimal subscript
        // (e.g. Fe0.95O, Fe1.5O2, YBa2Cu3O6.9 stay intact; CuSO4.5H2O, CuSO4.H2O, K2SO4.Al2(SO4)3.24H2O split).
        const isHydrateAdduct = /^\d*(?:H2O|D2O|NH3|EtOH|MeOH|CHCl3|DMSO|DMF)(?=$|[·•*.)\]}])/i.test(afterDot);
        const isDecimalSubscript =
          /[0-9]/.test(prev) &&
          /[0-9]/.test(next) &&
          !isHydrateAdduct;
        if (!isDecimalSubscript) {
          segments.push(str.slice(start, i));
          start = i + 1;
        }
      }
    }
  }

  segments.push(str.slice(start));
  return segments;
}

function addCounts(
  target: Record<string, number>,
  source: Record<string, number>,
  mult: number
): void {
  if (!Number.isFinite(mult) || mult <= 0 || mult > MAX_ATOM_COUNT) {
    throw new Error(`Formula multiplier exceeds safe limit (${MAX_ATOM_COUNT}).`);
  }
  for (const [sym, cnt] of Object.entries(source)) {
    const next = (target[sym] ?? 0) + cnt * mult;
    if (!Number.isFinite(next) || next > MAX_ATOM_COUNT) {
      throw new Error(`Atom count for "${sym}" exceeds safe limit (${MAX_ATOM_COUNT}).`);
    }
    target[sym] = next;
  }
}

function parseSegment(segment: string): Record<string, number> {
  if (!segment) {
    throw new Error('Empty hydrate segment in chemical formula.');
  }

  let idx = 0;
  const len = segment.length;

  function readNumber(allowDecimal: boolean): number {
    const start = idx;
    let seenDot = false;
    while (idx < len) {
      const ch = segment[idx];
      if (ch >= '0' && ch <= '9') {
        idx++;
      } else if (allowDecimal && ch === '.' && !seenDot) {
        seenDot = true;
        idx++;
      } else {
        break;
      }
    }
    if (idx === start) return 1;
    const val = Number(segment.slice(start, idx));
    if (!Number.isFinite(val) || val <= 0 || val > MAX_ATOM_COUNT) {
      throw new Error(`Invalid multiplier "${segment.slice(start, idx)}" in formula.`);
    }
    return val;
  }

  // Optional leading coefficient on hydrate segment (e.g., "5H2O" -> 5)
  const leadingMult = segment[0] >= '0' && segment[0] <= '9' ? readNumber(true) : 1;
  if (idx >= len) {
    throw new Error(`Missing chemical species after coefficient in "${segment}".`);
  }

  function parseGroup(expectedClose: string | null, depth: number): Record<string, number> {
    if (depth > MAX_BRACKET_DEPTH) {
      throw new Error(`Bracket nesting exceeds maximum depth (${MAX_BRACKET_DEPTH}).`);
    }
    const counts: Record<string, number> = {};

    while (idx < len) {
      const ch = segment[idx];
      if (CLOSE_SET.has(ch)) {
        if (expectedClose === null) {
          throw new Error(`Unmatched closing bracket "${ch}" in "${segment}".`);
        }
        if (ch !== expectedClose) {
          throw new Error(
            `Mismatched bracket: expected "${expectedClose}" but found "${ch}".`
          );
        }
        idx++; // consume closing bracket
        return counts;
      }

      if (ch in MATCHING_CLOSE) {
        const closeCh = MATCHING_CLOSE[ch];
        idx++; // consume opening bracket
        const inner = parseGroup(closeCh, depth + 1);
        if (Object.keys(inner).length === 0) {
          throw new Error(`Empty bracket group "${ch}${closeCh}" in "${segment}".`);
        }
        const mult = readNumber(true);
        addCounts(counts, inner, mult);
        continue;
      }

      if (ch >= 'A' && ch <= 'Z') {
        let sym = ch;
        idx++;
        if (idx < len && segment[idx] >= 'a' && segment[idx] <= 'z') {
          sym += segment[idx];
          idx++;
        }
        if (!ELEMENTS_BY_SYMBOL[sym]) {
          throw new Error(`Unknown chemical element symbol "${sym}".`);
        }
        const mult = readNumber(true);
        const nextCount = (counts[sym] ?? 0) + mult;
        if (!Number.isFinite(nextCount) || nextCount > MAX_ATOM_COUNT) {
          throw new Error(`Atom count for "${sym}" exceeds safe limit (${MAX_ATOM_COUNT}).`);
        }
        counts[sym] = nextCount;
        continue;
      }

      throw new Error(`Unexpected character "${ch}" at position ${idx + 1} in "${segment}".`);
    }

    if (expectedClose !== null) {
      throw new Error(`Missing closing bracket "${expectedClose}" in "${segment}".`);
    }
    return counts;
  }

  const groupCounts = parseGroup(null, 0);
  const result: Record<string, number> = {};
  addCounts(result, groupCounts, leadingMult);
  return result;
}

/**
 * Parse a chemical formula (nested parentheses, coordination brackets, hydrates)
 * into elemental counts, IUPAC molar mass, and mass-percent composition.
 */
export function parseFormula(rawInput: string): ParsedFormula {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    throw new Error('Enter a chemical formula (e.g., CuSO4·5H2O or [Co(NH3)6]Cl3).');
  }
  if (trimmed.length > MAX_FORMULA_LEN) {
    throw new Error(`Formula exceeds maximum length (${MAX_FORMULA_LEN} characters).`);
  }

  const normalized = normalizeInput(trimmed);
  if (!normalized) {
    throw new Error('Invalid chemical formula.');
  }

  const segments = splitHydrateSegments(normalized);
  if (segments.length > MAX_SEGMENTS) {
    throw new Error(`Formula exceeds maximum hydrate/adduct segments (${MAX_SEGMENTS}).`);
  }
  const counts: Record<string, number> = {};

  for (const seg of segments) {
    const segCounts = parseSegment(seg);
    addCounts(counts, segCounts, 1);
  }

  const symbols = Object.keys(counts);
  if (symbols.length === 0) {
    throw new Error('No elements found in chemical formula.');
  }

  let molarMass = 0;
  for (const sym of symbols) {
    molarMass += ELEMENTS_BY_SYMBOL[sym].mass * counts[sym];
  }

  const breakdown: ElementBreakdown[] = symbols.map((sym) => {
    const el = ELEMENTS_BY_SYMBOL[sym];
    const count = counts[sym];
    const massContribution = el.mass * count;
    const massPercent = molarMass > 0 ? (massContribution / molarMass) * 100 : 0;
    return {
      symbol: sym,
      name: el.name,
      count,
      massContribution,
      massPercent,
    };
  });

  return {
    input: trimmed,
    normalized,
    counts,
    molarMass,
    breakdown,
  };
}
