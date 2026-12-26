/**
 * Temperature-corrected water auto-ionization constant pKw (0–60 °C).
 * Empirical fit matching NIST standard values (25 °C -> 14.00).
 */
export function estimatePKw(tempC = 25): number {
  const T = Math.min(60, Math.max(0, tempC));
  const tk = T + 273.15;
  // Standard empirical correlation: pKw = 4470.99/T - 6.0875 + 0.01706*T
  return 4470.99 / tk - 6.0875 + 0.01706 * tk;
}

/* -------------------- 1. Exact Strong / Weak Acid-Base pH -------------------- */
export type AcidBaseMode = 'strong_acid' | 'strong_base' | 'weak_acid' | 'weak_base';

export interface AcidBaseInput {
  mode: AcidBaseMode;
  concM: number; // analytical concentration (M)
  pKa?: number | null; // required for weak_acid / weak_base (pKb = pKw - pKa if base)
  tempC?: number | null;
}

export interface AcidBaseResult {
  mode: AcidBaseMode;
  pH: number;
  pOH: number;
  pKw: number;
  hConcM: number;
  ohConcM: number;
  percentIonized: number;
  usedApproximationWarning: string | null;
}

export function solveAcidBasePH(input: AcidBaseInput): AcidBaseResult {
  const c = input.concM;
  if (!Number.isFinite(c) || c <= 0) {
    throw new Error('Concentration must be a positive number (M).');
  }
  const tempC =
    input.tempC !== null && input.tempC !== undefined && Number.isFinite(input.tempC)
      ? input.tempC
      : 25;
  const pKw = estimatePKw(tempC);
  const kw = Math.pow(10, -pKw);

  let hConcM = 0;
  let ohConcM = 0;
  let percentIonized = 100;
  let warn: string | null = null;

  if (input.mode === 'strong_acid') {
    // Exact charge balance: [H+]^2 - c[H+] - Kw = 0
    hConcM = (c + Math.sqrt(c * c + 4 * kw)) / 2;
    ohConcM = kw / hConcM;
    percentIonized = 100;
  } else if (input.mode === 'strong_base') {
    ohConcM = (c + Math.sqrt(c * c + 4 * kw)) / 2;
    hConcM = kw / ohConcM;
    percentIonized = 100;
  } else if (input.mode === 'weak_acid') {
    if (input.pKa === null || input.pKa === undefined || !Number.isFinite(input.pKa)) {
      throw new Error('Enter pKa for weak acid calculation.');
    }
    const ka = Math.pow(10, -input.pKa);
    // Exact quadratic: x^2 + Ka*x - Ka*c = 0
    const x = (-ka + Math.sqrt(ka * ka + 4 * ka * c)) / 2;
    hConcM = Math.max(x, Math.sqrt(kw) * (x < 1e-9 ? 1 : 0));
    ohConcM = kw / hConcM;
    percentIonized = Math.min(100, (x / c) * 100);
    if (percentIonized > 5) {
      warn = `5% approximation invalid (${percentIonized.toFixed(1)}% ionized) — exact quadratic used.`;
    }
  } else {
    if (input.pKa === null || input.pKa === undefined || !Number.isFinite(input.pKa)) {
      throw new Error('Enter pKb (or conjugate pKa in the field) for weak base calculation.');
    }
    // Treat input.pKa field as pKb directly for weak bases to stay intuitive
    const kb = Math.pow(10, -input.pKa);
    const x = (-kb + Math.sqrt(kb * kb + 4 * kb * c)) / 2;
    ohConcM = Math.max(x, Math.sqrt(kw) * (x < 1e-9 ? 1 : 0));
    hConcM = kw / ohConcM;
    percentIonized = Math.min(100, (x / c) * 100);
    if (percentIonized > 5) {
      warn = `5% approximation invalid (${percentIonized.toFixed(1)}% ionized) — exact quadratic used.`;
    }
  }

  const pH = -Math.log10(Math.max(hConcM, 1e-18));
  const pOH = -Math.log10(Math.max(ohConcM, 1e-18));
  return {
    mode: input.mode,
    pH,
    pOH,
    pKw,
    hConcM,
    ohConcM,
    percentIonized,
    usedApproximationWarning: warn,
  };
}

/* -------------------- 2. Titration Curve Analyzer -------------------- */
export interface TitrationPoint {
  volumeMl: number;
  pH: number;
}

export interface TitrationAnalysisResult {
  points: TitrationPoint[];
  derivatives: Array<{ midVolMl: number; dPhDv: number }>;
  equivalenceVolMl: number;
  equivalencePH: number;
  maxSlope: number;
  halfEquivalenceVolMl: number;
  estimatedPka: number | null;
  warning: string | null;
}

export function analyzeTitrationSeries(rawPoints: TitrationPoint[]): TitrationAnalysisResult {
  const cleaned = rawPoints
    .filter((p) => Number.isFinite(p.volumeMl) && p.volumeMl >= 0 && Number.isFinite(p.pH))
    .sort((a, b) => a.volumeMl - b.volumeMl);

  // Deduplicate identical volumes by averaging pH
  const grouped = new Map<number, number[]>();
  for (const pt of cleaned) {
    const arr = grouped.get(pt.volumeMl) ?? [];
    arr.push(pt.pH);
    grouped.set(pt.volumeMl, arr);
  }
  const points: TitrationPoint[] = Array.from(grouped.entries()).map(([volumeMl, phs]) => ({
    volumeMl,
    pH: phs.reduce((a, b) => a + b, 0) / phs.length,
  }));

  if (points.length < 2) {
    throw new Error('Provide at least 2 distinct (mL, pH) titration points.');
  }

  const derivatives: Array<{ midVolMl: number; dPhDv: number }> = [];
  let maxAbsSlope = -1;
  let bestIdx = 0;

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const dv = b.volumeMl - a.volumeMl;
    if (dv <= 1e-9) continue;
    const slope = (b.pH - a.pH) / dv;
    derivatives.push({ midVolMl: (a.volumeMl + b.volumeMl) / 2, dPhDv: slope });
    if (Math.abs(slope) > maxAbsSlope) {
      maxAbsSlope = Math.abs(slope);
      bestIdx = derivatives.length - 1;
    }
  }

  const bestDeriv = derivatives[bestIdx];
  const equivalenceVolMl = bestDeriv.midVolMl;
  const pA = points[bestIdx];
  const pB = points[bestIdx + 1] ?? pA;
  const equivalencePH = (pA.pH + pB.pH) / 2;
  const halfEquivalenceVolMl = equivalenceVolMl / 2;

  // Linear interpolation for pH at V_eq / 2
  let estimatedPka: number | null = null;
  if (
    halfEquivalenceVolMl >= points[0].volumeMl &&
    halfEquivalenceVolMl <= points[points.length - 1].volumeMl
  ) {
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (halfEquivalenceVolMl >= a.volumeMl && halfEquivalenceVolMl <= b.volumeMl) {
        const frac = (halfEquivalenceVolMl - a.volumeMl) / Math.max(1e-9, b.volumeMl - a.volumeMl);
        estimatedPka = a.pH + frac * (b.pH - a.pH);
        break;
      }
    }
  }

  const warning =
    points.length < 4
      ? 'Only a few points provided — add readings closer to the steep jump for sharper V_eq accuracy.'
      : null;

  return {
    points,
    derivatives,
    equivalenceVolMl,
    equivalencePH,
    maxSlope: bestDeriv.dPhDv,
    halfEquivalenceVolMl,
    estimatedPka,
    warning,
  };
}

/* -------------------- 3. Beer-Lambert Calibration (A = εbc) -------------------- */
export interface BeerLambertPoint {
  conc: number;
  abs: number;
}

export interface BeerLambertResult {
  standards: BeerLambertPoint[];
  slope: number; // ε·b
  intercept: number;
  rSquared: number;
  unknownAbs: number | null;
  solvedUnknownConc: number | null;
  extrapolated: boolean;
  warning: string | null;
}

export function fitBeerLambert(
  rawStandards: BeerLambertPoint[],
  unknownAbs: number | null = null
): BeerLambertResult {
  const standards = rawStandards.filter(
    (s) => Number.isFinite(s.conc) && s.conc >= 0 && Number.isFinite(s.abs)
  );
  if (standards.length < 2) {
    throw new Error('Provide at least 2 (concentration, Abs) calibration standards.');
  }

  const n = standards.length;
  const meanX = standards.reduce((a, p) => a + p.conc, 0) / n;
  const meanY = standards.reduce((a, p) => a + p.abs, 0) / n;

  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (const p of standards) {
    const dx = p.conc - meanX;
    const dy = p.abs - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  }

  if (sxx <= 1e-18) {
    throw new Error('Calibration standards must span at least 2 distinct concentrations.');
  }

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;

  let sse = 0;
  for (const p of standards) {
    const err = p.abs - (slope * p.conc + intercept);
    sse += err * err;
  }
  const rSquared = syy > 1e-18 ? Math.max(0, 1 - sse / syy) : 1;

  let solvedUnknownConc: number | null = null;
  let extrapolated = false;
  if (unknownAbs !== null && Number.isFinite(unknownAbs) && Math.abs(slope) > 1e-12) {
    solvedUnknownConc = (unknownAbs - intercept) / slope;
    const minAbs = Math.min(...standards.map((s) => s.abs));
    const maxAbs = Math.max(...standards.map((s) => s.abs));
    extrapolated = unknownAbs < minAbs || unknownAbs > maxAbs;
  }

  const warnings: string[] = [];
  if (rSquared < 0.99) {
    warnings.push(`Linearity R² = ${rSquared.toFixed(4)} (< 0.99) — check dilutions or stray light.`);
  }
  if (extrapolated) {
    warnings.push('Unknown absorbance lies outside the calibration standard range (extrapolated).');
  }

  return {
    standards,
    slope,
    intercept,
    rSquared,
    unknownAbs,
    solvedUnknownConc,
    extrapolated,
    warning: warnings.length > 0 ? warnings.join(' ') : null,
  };
}

/**
 * Parse multiline "(x, y)" pairs from textarea input (accepts comma, tab, space, arrow, colon).
 */
export function parseXyPairsText(text: string): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (const line of String(text ?? '').split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean) continue;
    const m = clean.match(
      /^([+-]?\d+(?:\.\d+)?)\s*(?:[a-zA-Zµ°]+)?\s*(?:[,;:\t]|->|→|\s+)\s*(?:pH|Abs|AU|OD)?\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)/i
    );
    if (m) {
      const x = Number(m[1]);
      const y = Number(m[2]);
      if (Number.isFinite(x) && Number.isFinite(y)) out.push({ x, y });
    }
  }
  return out;
}
