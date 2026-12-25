export const GAS_CONSTANT_R = 8.314462618; // J / (mol * K)

export type TempUnit = 'K' | 'C';
export type EnergyUnit = 'kJ/mol' | 'J/mol';
export type EntropyUnit = 'J/(mol·K)' | 'kJ/(mol·K)';
export type TimeUnit = 's' | 'min' | 'h';
export type ReactionOrder = 0 | 1 | 2;

export function toKelvin(val: number, unit: TempUnit): number {
  return unit === 'C' ? val + 273.15 : val;
}

export function fromKelvin(kelvin: number, unit: TempUnit): number {
  return unit === 'C' ? kelvin - 273.15 : kelvin;
}

export function toJoulesPerMol(val: number, unit: EnergyUnit): number {
  return unit === 'kJ/mol' ? val * 1000 : val;
}

export function fromJoulesPerMol(jPerMol: number, unit: EnergyUnit): number {
  return unit === 'kJ/mol' ? jPerMol / 1000 : jPerMol;
}

export function toJoulesPerMolK(val: number, unit: EntropyUnit): number {
  return unit === 'kJ/(mol·K)' ? val * 1000 : val;
}

export function fromJoulesPerMolK(val: number, unit: EntropyUnit): number {
  return unit === 'kJ/(mol·K)' ? val / 1000 : val;
}

export function toSeconds(val: number, unit: TimeUnit): number {
  if (unit === 'min') return val * 60;
  if (unit === 'h') return val * 3600;
  return val;
}

export function fromSeconds(sec: number, unit: TimeUnit): number {
  if (unit === 'min') return sec / 60;
  if (unit === 'h') return sec / 3600;
  return sec;
}

/* -------------------- 1. Gibbs Free Energy (ΔG = ΔH - TΔS) -------------------- */
export interface GibbsInput {
  dG: number | null;
  dGUnit: EnergyUnit;
  dH: number | null;
  dHUnit: EnergyUnit;
  T: number | null;
  TUnit: TempUnit;
  dS: number | null;
  dSUnit: EntropyUnit;
}

export interface GibbsResult {
  solvedField: 'dG' | 'dH' | 'T' | 'dS';
  dG: number;
  dH: number;
  T: number;
  dS: number;
  dGJ: number;
  dHJ: number;
  TK: number;
  dSJ: number;
  spontaneous: boolean;
  quadrantNote: string;
  crossoverTK: number | null;
  crossoverTC: number | null;
}

export function solveGibbs(input: GibbsInput): GibbsResult {
  const missing: Array<'dG' | 'dH' | 'T' | 'dS'> = [];
  if (input.dG === null) missing.push('dG');
  if (input.dH === null) missing.push('dH');
  if (input.T === null) missing.push('T');
  if (input.dS === null) missing.push('dS');

  if (missing.length !== 1) {
    throw new Error('Leave exactly one field blank among ΔG, ΔH, T, and ΔS.');
  }

  const solvedField = missing[0];
  let dGJ = input.dG !== null ? toJoulesPerMol(input.dG, input.dGUnit) : 0;
  let dHJ = input.dH !== null ? toJoulesPerMol(input.dH, input.dHUnit) : 0;
  let TK = input.T !== null ? toKelvin(input.T, input.TUnit) : 0;
  let dSJ = input.dS !== null ? toJoulesPerMolK(input.dS, input.dSUnit) : 0;

  if (input.T !== null && TK <= 0) {
    throw new Error('Temperature must be above absolute zero (> 0 K).');
  }

  if (solvedField === 'dG') {
    dGJ = dHJ - TK * dSJ;
  } else if (solvedField === 'dH') {
    dHJ = dGJ + TK * dSJ;
  } else if (solvedField === 'dS') {
    dSJ = (dHJ - dGJ) / TK;
  } else {
    if (Math.abs(dSJ) < 1e-12) {
      throw new Error('Cannot solve for T when ΔS = 0.');
    }
    TK = (dHJ - dGJ) / dSJ;
    if (TK <= 0) {
      throw new Error(
        `Solved temperature (${TK.toFixed(2)} K) is non-physical (≤ 0 K).`
      );
    }
  }

  let quadrantNote: string;
  let crossoverTK: number | null = null;
  if (dHJ < 0 && dSJ > 0) {
    quadrantNote = 'Spontaneous at all temperatures (exothermic & entropy-increasing).';
  } else if (dHJ > 0 && dSJ < 0) {
    quadrantNote = 'Non-spontaneous at all temperatures (endothermic & entropy-decreasing).';
  } else if (dHJ < 0 && dSJ < 0) {
    crossoverTK = dHJ / dSJ;
    quadrantNote = `Spontaneous at low T (below ${crossoverTK.toFixed(1)} K / ${(crossoverTK - 273.15).toFixed(1)} °C).`;
  } else if (dHJ > 0 && dSJ > 0) {
    crossoverTK = dHJ / dSJ;
    quadrantNote = `Spontaneous at high T (above ${crossoverTK.toFixed(1)} K / ${(crossoverTK - 273.15).toFixed(1)} °C).`;
  } else {
    quadrantNote = dGJ < 0 ? 'Spontaneous (ΔG < 0).' : dGJ > 0 ? 'Non-spontaneous (ΔG > 0).' : 'At equilibrium (ΔG = 0).';
  }

  return {
    solvedField,
    dG: fromJoulesPerMol(dGJ, input.dGUnit),
    dH: fromJoulesPerMol(dHJ, input.dHUnit),
    T: fromKelvin(TK, input.TUnit),
    dS: fromJoulesPerMolK(dSJ, input.dSUnit),
    dGJ,
    dHJ,
    TK,
    dSJ,
    spontaneous: dGJ < 0,
    quadrantNote,
    crossoverTK,
    crossoverTC: crossoverTK !== null ? crossoverTK - 273.15 : null,
  };
}

/* -------------------- 2. Equilibrium Constant (ΔG° = -RT ln K) -------------------- */
export interface EquilibriumInput {
  dG0: number | null;
  dG0Unit: EnergyUnit;
  T: number | null;
  TUnit: TempUnit;
  K: number | null;
}

export interface EquilibriumResult {
  solvedField: 'dG0' | 'T' | 'K';
  dG0: number;
  dG0J: number;
  T: number;
  TK: number;
  K: number;
  log10K: number;
  favorability: string;
}

export function solveEquilibrium(input: EquilibriumInput): EquilibriumResult {
  const missing: Array<'dG0' | 'T' | 'K'> = [];
  if (input.dG0 === null) missing.push('dG0');
  if (input.T === null) missing.push('T');
  if (input.K === null) missing.push('K');

  if (missing.length !== 1) {
    throw new Error('Leave exactly one field blank among ΔG°, T, and K.');
  }

  const solvedField = missing[0];
  let dG0J = input.dG0 !== null ? toJoulesPerMol(input.dG0, input.dG0Unit) : 0;
  let TK = input.T !== null ? toKelvin(input.T, input.TUnit) : 0;
  let K = input.K ?? 0;

  if (input.T !== null && TK <= 0) {
    throw new Error('Temperature must be above 0 K.');
  }
  if (input.K !== null && (!Number.isFinite(K) || K <= 0)) {
    throw new Error('Equilibrium constant K must be positive.');
  }

  if (solvedField === 'dG0') {
    dG0J = -GAS_CONSTANT_R * TK * Math.log(K);
  } else if (solvedField === 'K') {
    const exponent = -dG0J / (GAS_CONSTANT_R * TK);
    K = Math.exp(exponent);
  } else {
    const lnK = Math.log(K);
    if (Math.abs(lnK) < 1e-12) {
      throw new Error('Cannot solve for T when K = 1 (ln K = 0).');
    }
    TK = -dG0J / (GAS_CONSTANT_R * lnK);
    if (TK <= 0) {
      throw new Error('Solved temperature is non-physical (≤ 0 K).');
    }
  }

  const log10K = -dG0J / (GAS_CONSTANT_R * TK * Math.LN10);
  const favorability =
    K > 1.001
      ? 'Product-favored (K > 1, ΔG° < 0)'
      : K < 0.999
        ? 'Reactant-favored (K < 1, ΔG° > 0)'
        : 'Balanced equilibrium (K ≈ 1, ΔG° ≈ 0)';

  return {
    solvedField,
    dG0: fromJoulesPerMol(dG0J, input.dG0Unit),
    dG0J,
    T: fromKelvin(TK, input.TUnit),
    TK,
    K,
    log10K,
    favorability,
  };
}

/* -------------------- 3. Integrated Rate Laws & Half-Life -------------------- */
export interface KineticsInput {
  order: ReactionOrder;
  a0: number | null; // M
  at: number | null; // M
  k: number | null; // in 1 / timeUnit (M/tu, 1/tu, 1/(M*tu))
  t: number | null;
  timeUnit: TimeUnit;
}

export interface KineticsResult {
  solvedField: 'a0' | 'at' | 'k' | 't';
  order: ReactionOrder;
  a0: number;
  at: number;
  k: number;
  kUnitLabel: string;
  t: number;
  timeUnit: TimeUnit;
  halfLife: number;
  percentRemaining: number;
  curvePoints: Array<{ t: number; conc: number }>;
}

export function rateConstantUnitLabel(order: ReactionOrder, tu: TimeUnit): string {
  if (order === 0) return `M·${tu}⁻¹`;
  if (order === 1) return `${tu}⁻¹`;
  return `M⁻¹·${tu}⁻¹`;
}

export function solveKinetics(input: KineticsInput): KineticsResult {
  const missing: Array<'a0' | 'at' | 'k' | 't'> = [];
  if (input.a0 === null) missing.push('a0');
  if (input.at === null) missing.push('at');
  if (input.k === null) missing.push('k');
  if (input.t === null) missing.push('t');

  if (missing.length !== 1) {
    throw new Error('Leave exactly one field blank among [A]₀, [A]_t, k, and t.');
  }

  const solvedField = missing[0];
  let a0 = input.a0 ?? 0;
  let at = input.at ?? 0;
  let k = input.k ?? 0;
  let t = input.t ?? 0;

  if (input.a0 !== null && a0 <= 0) throw new Error('[A]₀ must be positive.');
  if (input.k !== null && k <= 0) throw new Error('Rate constant k must be positive.');
  if (input.t !== null && t < 0) throw new Error('Time t cannot be negative.');
  if (input.at !== null && at < 0) throw new Error('[A]_t cannot be negative.');

  if (input.order === 0) {
    // [A]_t = [A]_0 - k t
    if (solvedField === 'at') at = Math.max(0, a0 - k * t);
    else if (solvedField === 'a0') a0 = at + k * t;
    else if (solvedField === 'k') {
      if (t <= 0) throw new Error('Time t must be > 0 to solve for k.');
      if (at >= a0) throw new Error('[A]_t must be less than [A]₀ for decay.');
      k = (a0 - at) / t;
    } else {
      if (at > a0) throw new Error('[A]_t cannot exceed [A]₀.');
      t = (a0 - at) / k;
    }
  } else if (input.order === 1) {
    // ln([A]_t / [A]_0) = -k t
    if (input.at !== null && at <= 0) throw new Error('[A]_t must be > 0 for 1st-order kinetics.');
    if (solvedField === 'at') at = a0 * Math.exp(-k * t);
    else if (solvedField === 'a0') a0 = at * Math.exp(k * t);
    else if (solvedField === 'k') {
      if (t <= 0) throw new Error('Time t must be > 0 to solve for k.');
      if (at >= a0) throw new Error('[A]_t must be less than [A]₀.');
      k = Math.log(a0 / at) / t;
    } else {
      if (at > a0) throw new Error('[A]_t cannot exceed [A]₀.');
      t = Math.log(a0 / at) / k;
    }
  } else {
    // 1/[A]_t - 1/[A]_0 = k t
    if (input.at !== null && at <= 0) throw new Error('[A]_t must be > 0 for 2nd-order kinetics.');
    if (solvedField === 'at') at = 1 / (1 / a0 + k * t);
    else if (solvedField === 'a0') {
      const denom = 1 / at - k * t;
      if (denom <= 0) throw new Error('No positive [A]₀ satisfies 1/[A]₀ = 1/[A]_t − kt.');
      a0 = 1 / denom;
    } else if (solvedField === 'k') {
      if (t <= 0) throw new Error('Time t must be > 0 to solve for k.');
      if (at >= a0) throw new Error('[A]_t must be less than [A]₀.');
      k = (1 / at - 1 / a0) / t;
    } else {
      if (at > a0) throw new Error('[A]_t cannot exceed [A]₀.');
      t = (1 / at - 1 / a0) / k;
    }
  }

  const halfLife =
    input.order === 0
      ? a0 / (2 * k)
      : input.order === 1
        ? Math.LN2 / k
        : 1 / (k * a0);

  const tMax = Math.max(t * 1.25, halfLife * 3, 1e-6);
  const steps = 40;
  const curvePoints: Array<{ t: number; conc: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const ti = (tMax * i) / steps;
    let ci: number;
    if (input.order === 0) ci = Math.max(0, a0 - k * ti);
    else if (input.order === 1) ci = a0 * Math.exp(-k * ti);
    else ci = 1 / (1 / a0 + k * ti);
    curvePoints.push({ t: ti, conc: ci });
  }

  return {
    solvedField,
    order: input.order,
    a0,
    at,
    k,
    kUnitLabel: rateConstantUnitLabel(input.order, input.timeUnit),
    t,
    timeUnit: input.timeUnit,
    halfLife,
    percentRemaining: a0 > 0 ? (at / a0) * 100 : 0,
    curvePoints,
  };
}

/* -------------------- 4. Two-Point Arrhenius Equation -------------------- */
export interface ArrheniusInput {
  k1: number | null;
  T1: number | null;
  T1Unit: TempUnit;
  k2: number | null;
  T2: number | null;
  T2Unit: TempUnit;
  EaKJ: number | null; // kJ/mol
}

export interface ArrheniusResult {
  solvedField: 'EaKJ' | 'k2' | 'k1';
  k1: number;
  T1K: number;
  k2: number;
  T2K: number;
  EaKJ: number;
  EaJ: number;
  rateRatio: number;
}

export function solveArrhenius(input: ArrheniusInput): ArrheniusResult {
  if (input.T1 === null || input.T2 === null) {
    throw new Error('Both T1 and T2 are required for two-point Arrhenius.');
  }
  const T1K = toKelvin(input.T1, input.T1Unit);
  const T2K = toKelvin(input.T2, input.T2Unit);
  if (T1K <= 0 || T2K <= 0) {
    throw new Error('Temperatures must be above 0 K.');
  }
  if (Math.abs(T1K - T2K) < 1e-9) {
    throw new Error('T1 and T2 must be distinct temperatures.');
  }

  const missing: Array<'EaKJ' | 'k2' | 'k1'> = [];
  if (input.EaKJ === null) missing.push('EaKJ');
  if (input.k2 === null) missing.push('k2');
  if (input.k1 === null) missing.push('k1');

  if (missing.length !== 1) {
    throw new Error('Leave exactly one field blank among k1, k2, and Ea.');
  }

  const solvedField = missing[0];
  let k1 = input.k1 ?? 0;
  let k2 = input.k2 ?? 0;
  let EaJ = input.EaKJ !== null ? input.EaKJ * 1000 : 0;

  if (input.k1 !== null && k1 <= 0) throw new Error('k1 must be positive.');
  if (input.k2 !== null && k2 <= 0) throw new Error('k2 must be positive.');

  const invDiff = 1 / T1K - 1 / T2K; // ln(k2/k1) = (Ea / R) * (1/T1 - 1/T2)

  if (solvedField === 'EaKJ') {
    EaJ = (GAS_CONSTANT_R * Math.log(k2 / k1)) / invDiff;
  } else if (solvedField === 'k2') {
    k2 = k1 * Math.exp((EaJ / GAS_CONSTANT_R) * invDiff);
  } else {
    k1 = k2 / Math.exp((EaJ / GAS_CONSTANT_R) * invDiff);
  }

  return {
    solvedField,
    k1,
    T1K,
    k2,
    T2K,
    EaKJ: EaJ / 1000,
    EaJ,
    rateRatio: k1 > 0 ? k2 / k1 : 0,
  };
}
