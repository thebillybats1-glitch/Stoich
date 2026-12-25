export type MassUnit = 'ug' | 'mg' | 'g' | 'kg';
export type VolumeUnit = 'uL' | 'mL' | 'L';
export type ConcUnit = 'uM' | 'mM' | 'M';

const MASS_TO_G: Record<MassUnit, number> = {
  ug: 1e-6,
  mg: 1e-3,
  g: 1,
  kg: 1e3,
};

const VOL_TO_L: Record<VolumeUnit, number> = {
  uL: 1e-6,
  mL: 1e-3,
  L: 1,
};

const CONC_TO_M: Record<ConcUnit, number> = {
  uM: 1e-6,
  mM: 1e-3,
  M: 1,
};

export function toGrams(val: number, unit: MassUnit): number {
  return val * MASS_TO_G[unit];
}

export function fromGrams(grams: number, unit: MassUnit): number {
  return grams / MASS_TO_G[unit];
}

export function toLiters(val: number, unit: VolumeUnit): number {
  return val * VOL_TO_L[unit];
}

export function fromLiters(liters: number, unit: VolumeUnit): number {
  return liters / VOL_TO_L[unit];
}

export function toMolar(val: number, unit: ConcUnit): number {
  return val * CONC_TO_M[unit];
}

export function fromMolar(molar: number, unit: ConcUnit): number {
  return molar / CONC_TO_M[unit];
}

/* -------------------- 1. Dilution (C1 * V1 = C2 * V2) -------------------- */
export interface DilutionInput {
  c1: number | null;
  c1Unit: ConcUnit;
  v1: number | null;
  v1Unit: VolumeUnit;
  c2: number | null;
  c2Unit: ConcUnit;
  v2: number | null;
  v2Unit: VolumeUnit;
}

export interface DilutionResult {
  solvedField: 'c1' | 'v1' | 'c2' | 'v2';
  c1: number;
  v1: number;
  c2: number;
  v2: number;
  c1M: number;
  v1L: number;
  c2M: number;
  v2L: number;
  dilutionFactor: number;
  solventToAddL: number;
}

export function solveDilution(input: DilutionInput): DilutionResult {
  const missing: Array<'c1' | 'v1' | 'c2' | 'v2'> = [];
  if (input.c1 === null) missing.push('c1');
  if (input.v1 === null) missing.push('v1');
  if (input.c2 === null) missing.push('c2');
  if (input.v2 === null) missing.push('v2');

  if (missing.length !== 1) {
    throw new Error('Leave exactly one field blank to solve C1V1 = C2V2.');
  }

  const checkPos = (v: number | null, label: string) => {
    if (v !== null && (!Number.isFinite(v) || v <= 0)) {
      throw new Error(`${label} must be a positive number.`);
    }
  };
  checkPos(input.c1, 'C1');
  checkPos(input.v1, 'V1');
  checkPos(input.c2, 'C2');
  checkPos(input.v2, 'V2');

  const solvedField = missing[0];
  let c1M = input.c1 !== null ? toMolar(input.c1, input.c1Unit) : 0;
  let v1L = input.v1 !== null ? toLiters(input.v1, input.v1Unit) : 0;
  let c2M = input.c2 !== null ? toMolar(input.c2, input.c2Unit) : 0;
  let v2L = input.v2 !== null ? toLiters(input.v2, input.v2Unit) : 0;

  if (solvedField === 'c1') c1M = (c2M * v2L) / v1L;
  else if (solvedField === 'v1') v1L = (c2M * v2L) / c1M;
  else if (solvedField === 'c2') c2M = (c1M * v1L) / v2L;
  else v2L = (c1M * v1L) / c2M;

  return {
    solvedField,
    c1: fromMolar(c1M, input.c1Unit),
    v1: fromLiters(v1L, input.v1Unit),
    c2: fromMolar(c2M, input.c2Unit),
    v2: fromLiters(v2L, input.v2Unit),
    c1M,
    v1L,
    c2M,
    v2L,
    dilutionFactor: c2M > 0 ? c1M / c2M : 0,
    solventToAddL: Math.max(0, v2L - v1L),
  };
}

/* -------------------- 2. Molarity, Molality & ppm/ppb -------------------- */
export interface MolarityInput {
  mass: number | null;
  massUnit: MassUnit;
  molarMass: number | null; // g/mol
  volume: number | null;
  volumeUnit: VolumeUnit;
  molarity: number | null;
  molarityUnit: ConcUnit;
  solventMassKg?: number | null; // optional for molality
}

export interface MolarityResult {
  solvedField: 'mass' | 'molarMass' | 'volume' | 'molarity';
  mass: number;
  massG: number;
  molarMass: number;
  volume: number;
  volumeL: number;
  molarity: number;
  molarityM: number;
  moles: number;
  ppmMgPerL: number;
  ppbUgPerL: number;
  molalityMolPerKg: number | null;
}

export function solveMolarity(input: MolarityInput): MolarityResult {
  const missing: Array<'mass' | 'molarMass' | 'volume' | 'molarity'> = [];
  if (input.mass === null) missing.push('mass');
  if (input.molarMass === null) missing.push('molarMass');
  if (input.volume === null) missing.push('volume');
  if (input.molarity === null) missing.push('molarity');

  if (missing.length !== 1) {
    throw new Error(
      'Leave exactly one field blank among Mass, Molar Mass, Volume, and Molarity.'
    );
  }

  for (const [val, label] of [
    [input.mass, 'Mass'],
    [input.molarMass, 'Molar mass'],
    [input.volume, 'Volume'],
    [input.molarity, 'Molarity'],
  ] as const) {
    if (val !== null && (!Number.isFinite(val) || val <= 0)) {
      throw new Error(`${label} must be a positive number.`);
    }
  }

  const solvedField = missing[0];
  let massG = input.mass !== null ? toGrams(input.mass, input.massUnit) : 0;
  let mw = input.molarMass ?? 0;
  let volL = input.volume !== null ? toLiters(input.volume, input.volumeUnit) : 0;
  let molM = input.molarity !== null ? toMolar(input.molarity, input.molarityUnit) : 0;

  if (solvedField === 'mass') massG = molM * volL * mw;
  else if (solvedField === 'molarMass') mw = massG / (molM * volL);
  else if (solvedField === 'volume') volL = massG / (mw * molM);
  else molM = massG / (mw * volL);

  const moles = massG / mw;
  const ppmMgPerL = (massG * 1000) / volL; // mg/L (aqueous ppm)
  const ppbUgPerL = ppmMgPerL * 1000;
  const molalityMolPerKg =
    input.solventMassKg !== null &&
    input.solventMassKg !== undefined &&
    Number.isFinite(input.solventMassKg) &&
    input.solventMassKg > 0
      ? moles / input.solventMassKg
      : null;

  return {
    solvedField,
    mass: fromGrams(massG, input.massUnit),
    massG,
    molarMass: mw,
    volume: fromLiters(volL, input.volumeUnit),
    volumeL: volL,
    molarity: fromMolar(molM, input.molarityUnit),
    molarityM: molM,
    moles,
    ppmMgPerL,
    ppbUgPerL,
    molalityMolPerKg,
  };
}

/* -------------------- 3. Buffer pH (Henderson-Hasselbalch) -------------------- */
export interface BufferInput {
  pH: number | null;
  pKa: number | null;
  baseConc: number | null; // [A-]
  baseUnit: ConcUnit;
  acidConc: number | null; // [HA]
  acidUnit: ConcUnit;
}

export interface BufferResult {
  solvedField: 'pH' | 'pKa' | 'baseConc' | 'acidConc';
  pH: number;
  pKa: number;
  baseConc: number;
  acidConc: number;
  baseM: number;
  acidM: number;
  ratio: number; // [A-] / [HA]
  totalBufferM: number;
  warnings: string[];
}

export function solveBufferPH(input: BufferInput): BufferResult {
  const missing: Array<'pH' | 'pKa' | 'baseConc' | 'acidConc'> = [];
  if (input.pH === null) missing.push('pH');
  if (input.pKa === null) missing.push('pKa');
  if (input.baseConc === null) missing.push('baseConc');
  if (input.acidConc === null) missing.push('acidConc');

  if (missing.length !== 1) {
    throw new Error(
      'Leave exactly one field blank among pH, pKa, [A⁻], and [HA].'
    );
  }

  if (input.baseConc !== null && (!Number.isFinite(input.baseConc) || input.baseConc <= 0)) {
    throw new Error('Conjugate base [A⁻] must be positive.');
  }
  if (input.acidConc !== null && (!Number.isFinite(input.acidConc) || input.acidConc <= 0)) {
    throw new Error('Weak acid [HA] must be positive.');
  }
  if (input.pH !== null && !Number.isFinite(input.pH)) {
    throw new Error('pH must be a valid number.');
  }
  if (input.pKa !== null && !Number.isFinite(input.pKa)) {
    throw new Error('pKa must be a valid number.');
  }

  const solvedField = missing[0];
  let pH = input.pH ?? 0;
  let pKa = input.pKa ?? 0;
  let baseM = input.baseConc !== null ? toMolar(input.baseConc, input.baseUnit) : 0;
  let acidM = input.acidConc !== null ? toMolar(input.acidConc, input.acidUnit) : 0;

  if (solvedField === 'pH') {
    pH = pKa + Math.log10(baseM / acidM);
  } else if (solvedField === 'pKa') {
    pKa = pH - Math.log10(baseM / acidM);
  } else if (solvedField === 'baseConc') {
    baseM = acidM * Math.pow(10, pH - pKa);
  } else {
    acidM = baseM / Math.pow(10, pH - pKa);
  }

  const ratio = baseM / acidM;
  const totalBufferM = baseM + acidM;
  const warnings: string[] = [];

  if (ratio < 0.1 || ratio > 10) {
    warnings.push(
      `[A⁻]/[HA] ratio (${ratio.toPrecision(3)}) is outside the 0.1–10 (pKa ± 1) buffer capacity window; Henderson-Hasselbalch loses accuracy.`
    );
  }
  if (totalBufferM < 1e-4) {
    warnings.push(
      `Total buffer concentration (${(totalBufferM * 1e6).toFixed(1)} µM) is very dilute (< 10⁻⁴ M); water auto-ionization affects true pH.`
    );
  }

  return {
    solvedField,
    pH,
    pKa,
    baseConc: fromMolar(baseM, input.baseUnit),
    acidConc: fromMolar(acidM, input.acidUnit),
    baseM,
    acidM,
    ratio,
    totalBufferM,
    warnings,
  };
}
