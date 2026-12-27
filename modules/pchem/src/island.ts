import './pchem.css';
import { parseFormula, type ParsedFormula } from './engine/formula';
import {
  balanceEquation,
  computeStoichiometry,
  type AmountUnit,
  type BalancedEquation,
  type ReactantAmountInput,
  type StoichiometryResult,
} from './engine/balancer';
import {
  solveBufferPH,
  solveDilution,
  solveMolarity,
  type ConcUnit,
  type MassUnit,
  type VolumeUnit,
} from './engine/solutions';
import {
  solveArrhenius,
  solveEquilibrium,
  solveGibbs,
  solveKinetics,
  type EnergyUnit,
  type EntropyUnit,
  type ReactionOrder,
  type TempUnit,
  type TimeUnit,
} from './engine/thermo_kinetics';
import { COMMON_BUFFER_PKAS } from './data/pka_table';
import {
  analyzeTitrationSeries,
  fitBeerLambert,
  parseXyPairsText,
  solveAcidBasePH,
  type AcidBaseMode,
} from './engine/analytical';
import {
  renderBeerLambertSvg,
  renderKineticsDecaySvg,
  renderTitrationCurveSvg,
} from './svg_curve';
import type {
  CompoundLookupItem,
  CustomConstant,
  LabTransferPayload,
  PchemCalcType,
  PchemSyncedState,
  PinnedCalc,
  StoichHostBridge,
} from './types';

type PchemTab = 'stoich' | 'solutions' | 'thermo' | 'pinned';

function esc(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function numOrNull(raw: string): number | null {
  const t = String(raw ?? '').trim();
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

function fmtNum(n: number, sig = 4): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e5 || abs < 1e-3) return n.toExponential(sig - 1);
  return Number(n.toPrecision(sig)).toString();
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

interface PchemUIState {
  tab: PchemTab;
  transferNote: string | null;

  // Formula
  formulaInput: string;
  formulaResult: ParsedFormula | null;
  formulaError: string | null;

  // Equation balancer + Stoichiometry
  eqInput: string;
  balanced: BalancedEquation | null;
  eqError: string | null;
  reactantAmounts: Array<{ amount: string; unit: AmountUnit }>;
  targetProductIdx: number;
  actualYieldAmount: string;
  actualYieldUnit: AmountUnit;
  stoichResult: StoichiometryResult | null;
  stoichError: string | null;

  // Dilution
  dil: {
    c1: string;
    c1Unit: ConcUnit;
    v1: string;
    v1Unit: VolumeUnit;
    c2: string;
    c2Unit: ConcUnit;
    v2: string;
    v2Unit: VolumeUnit;
  };
  dilResultText: string | null;
  dilExtra: Array<[string, string]>;
  dilError: string | null;

  // Molarity
  mol: {
    formula: string;
    mass: string;
    massUnit: MassUnit;
    molarMass: string;
    volume: string;
    volumeUnit: VolumeUnit;
    molarity: string;
    molarityUnit: ConcUnit;
    solventKg: string;
  };
  molResultText: string | null;
  molExtra: Array<[string, string]>;
  molError: string | null;

  // Buffer pH
  buf: {
    pH: string;
    pKa: string;
    baseConc: string;
    baseUnit: ConcUnit;
    acidConc: string;
    acidUnit: ConcUnit;
  };
  bufResultText: string | null;
  bufExtra: Array<[string, string]>;
  bufWarnings: string[];
  bufError: string | null;

  // Exact Acid/Base pH
  ab: {
    mode: AcidBaseMode;
    concM: string;
    pKa: string;
    tempC: string;
  };
  abResultText: string | null;
  abExtra: Array<[string, string]>;
  abWarning: string | null;
  abError: string | null;

  // Titration Curve Analyzer
  titr: {
    rawText: string;
  };
  titrResultText: string | null;
  titrExtra: Array<[string, string]>;
  titrSvg: string | null;
  titrWarning: string | null;
  titrError: string | null;

  // Beer-Lambert Calibration
  bl: {
    rawText: string;
    concUnit: string;
    wavelengthNm: string;
    unknownAbs: string;
  };
  blResultText: string | null;
  blExtra: Array<[string, string]>;
  blSvg: string | null;
  blWarning: string | null;
  blError: string | null;

  // D1 Compound Lookup
  cmpQuery: string;
  cmpResults: CompoundLookupItem[];
  cmpBusy: boolean;
  cmpError: string | null;

  // Kinetics timer helper
  kinHalfLifeMin: number | null;

  // Gibbs
  gibbs: {
    dG: string;
    dGUnit: EnergyUnit;
    dH: string;
    dHUnit: EnergyUnit;
    T: string;
    TUnit: TempUnit;
    dS: string;
    dSUnit: EntropyUnit;
  };
  gibbsResultText: string | null;
  gibbsExtra: Array<[string, string]>;
  gibbsNote: string | null;
  gibbsError: string | null;

  // Equilibrium
  eqK: {
    dG0: string;
    dG0Unit: EnergyUnit;
    T: string;
    TUnit: TempUnit;
    K: string;
  };
  eqKResultText: string | null;
  eqKExtra: Array<[string, string]>;
  eqKError: string | null;

  // Kinetics
  kin: {
    order: ReactionOrder;
    a0: string;
    at: string;
    k: string;
    t: string;
    timeUnit: TimeUnit;
  };
  kinResultText: string | null;
  kinExtra: Array<[string, string]>;
  kinSvg: string | null;
  kinError: string | null;

  // Arrhenius
  arr: {
    k1: string;
    T1: string;
    T1Unit: TempUnit;
    k2: string;
    T2: string;
    T2Unit: TempUnit;
    EaKJ: string;
  };
  arrResultText: string | null;
  arrExtra: Array<[string, string]>;
  arrError: string | null;

  // Custom constant form
  newConstName: string;
  newConstKind: CustomConstant['kind'];
  newConstFormula: string;
  newConstValue: string;
}

function createInitialUIState(): PchemUIState {
  const initFormula = 'CuSO4·5H2O';
  const initEq = 'Fe2O3 + CO -> Fe + CO2';
  let balanced: BalancedEquation | null = null;
  try {
    balanced = balanceEquation(initEq);
  } catch {
    balanced = null;
  }
  return {
    tab: 'stoich',
    transferNote: null,

    formulaInput: initFormula,
    formulaResult: parseFormula(initFormula),
    formulaError: null,

    eqInput: initEq,
    balanced,
    eqError: null,
    reactantAmounts: [
      { amount: '15.0', unit: 'g' },
      { amount: '10.0', unit: 'g' },
    ],
    targetProductIdx: 0,
    actualYieldAmount: '9.2',
    actualYieldUnit: 'g',
    stoichResult: null,
    stoichError: null,

    dil: {
      c1: '1.0',
      c1Unit: 'M',
      v1: '',
      v1Unit: 'mL',
      c2: '50',
      c2Unit: 'mM',
      v2: '250',
      v2Unit: 'mL',
    },
    dilResultText: null,
    dilExtra: [],
    dilError: null,

    mol: {
      formula: 'NaCl',
      mass: '',
      massUnit: 'g',
      molarMass: '58.44',
      volume: '500',
      volumeUnit: 'mL',
      molarity: '0.1',
      molarityUnit: 'M',
      solventKg: '',
    },
    molResultText: null,
    molExtra: [],
    molError: null,

    buf: {
      pH: '',
      pKa: '4.76',
      baseConc: '100',
      baseUnit: 'mM',
      acidConc: '100',
      acidUnit: 'mM',
    },
    bufResultText: null,
    bufExtra: [],
    bufWarnings: [],
    bufError: null,

    ab: {
      mode: 'weak_acid',
      concM: '0.10',
      pKa: '4.76',
      tempC: '25',
    },
    abResultText: null,
    abExtra: [],
    abWarning: null,
    abError: null,

    titr: {
      rawText: '0.0 mL  2.88\n12.5 mL  4.76\n20.0 mL  5.36\n24.5 mL  6.50\n25.5 mL  10.90\n30.0 mL  12.00',
    },
    titrResultText: null,
    titrExtra: [],
    titrSvg: null,
    titrWarning: null,
    titrError: null,

    bl: {
      rawText: '0.00  0.000\n0.10  0.148\n0.20  0.295\n0.40  0.588',
      concUnit: 'mM',
      wavelengthNm: '540',
      unknownAbs: '0.355',
    },
    blResultText: null,
    blExtra: [],
    blSvg: null,
    blWarning: null,
    blError: null,

    cmpQuery: '',
    cmpResults: [],
    cmpBusy: false,
    cmpError: null,

    kinHalfLifeMin: null,

    gibbs: {
      dG: '',
      dGUnit: 'kJ/mol',
      dH: '-92.4',
      dHUnit: 'kJ/mol',
      T: '25',
      TUnit: 'C',
      dS: '-198.7',
      dSUnit: 'J/(mol·K)',
    },
    gibbsResultText: null,
    gibbsExtra: [],
    gibbsNote: null,
    gibbsError: null,

    eqK: {
      dG0: '-33.0',
      dG0Unit: 'kJ/mol',
      T: '298.15',
      TUnit: 'K',
      K: '',
    },
    eqKResultText: null,
    eqKExtra: [],
    eqKError: null,

    kin: {
      order: 1,
      a0: '0.50',
      at: '',
      k: '0.025',
      t: '40',
      timeUnit: 'min',
    },
    kinResultText: null,
    kinExtra: [],
    kinSvg: null,
    kinError: null,

    arr: {
      k1: '0.012',
      T1: '25',
      T1Unit: 'C',
      k2: '0.048',
      T2: '45',
      T2Unit: 'C',
      EaKJ: '',
    },
    arrResultText: null,
    arrExtra: [],
    arrError: null,

    newConstName: '',
    newConstKind: 'reagent_mw',
    newConstFormula: '',
    newConstValue: '',
  };
}

let activeContainer: HTMLElement | null = null;
let activeBridge: StoichHostBridge | null = null;
let unsubscribeBridge: (() => void) | null = null;
let syncedState: PchemSyncedState = { pinnedCalcs: [], customConstants: {} };
let ui: PchemUIState = createInitialUIState();

function getActivePins(): PinnedCalc[] {
  return (syncedState.pinnedCalcs || [])
    .filter((p) => !p.deletedAt)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function getActiveConstants(): CustomConstant[] {
  return Object.values(syncedState.customConstants || {})
    .filter((c) => c && !c.deletedAt)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function commitSynced(updater: (prev: PchemSyncedState) => PchemSyncedState): void {
  syncedState = updater(syncedState);
  activeBridge?.saveModuleState(syncedState);
}

function savePin(
  calcType: PchemCalcType,
  title: string,
  inputs: Record<string, string | number | null>,
  units: Record<string, string>,
  resultSummary: string
): void {
  const now = Date.now();
  const activeExp = activeBridge?.getActiveExperiment?.() ?? null;
  const pin: PinnedCalc = {
    id: uid('pchem'),
    calcType,
    title,
    inputs,
    units,
    resultSummary,
    note: '',
    experimentId: activeExp?.id ?? null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  commitSynced((prev) => ({
    ...prev,
    pinnedCalcs: [pin, ...(prev.pinnedCalcs || [])].slice(0, 120),
  }));
  activeBridge?.showToast?.(`Pinned "${title}"`);
  render();
}

function logCalculationMarkdown(title: string, summary: string, extra?: Array<[string, string]>): void {
  const lines = [`### PChem · ${title}`, `- **Result:** ${summary}`];
  if (extra && extra.length > 0) {
    for (const [k, v] of extra) {
      lines.push(`- ${k}: ${v}`);
    }
  }
  const md = lines.join('\n');
  if (activeBridge?.appendToTodayLabNote) {
    activeBridge.appendToTodayLabNote(md);
  } else {
    activeBridge?.showToast?.('Lab note bridge unavailable');
  }
}

function loadPinnedCalculation(pin: PinnedCalc): void {
  const inp = pin.inputs || {};
  const u = pin.units || {};

  if (pin.calcType === 'formula') {
    ui.tab = 'stoich';
    ui.formulaInput = String(inp.formula ?? '');
    runFormula();
  } else if (pin.calcType === 'stoichiometry') {
    ui.tab = 'stoich';
    ui.eqInput = String(inp.equation ?? '');
    runBalance();
    if (ui.balanced) {
      ui.reactantAmounts = ui.balanced.reactants.map((_, idx) => ({
        amount: String(inp[`r_${idx}`] ?? ''),
        unit: (u[`r_${idx}`] as AmountUnit) || 'g',
      }));
      ui.targetProductIdx = Number(inp.targetProductIdx ?? 0) || 0;
      ui.actualYieldAmount = String(inp.actualYieldAmount ?? '');
      ui.actualYieldUnit = (u.actualYieldUnit as AmountUnit) || 'g';
      runStoich();
    }
  } else if (pin.calcType === 'dilution') {
    ui.tab = 'solutions';
    ui.dil = {
      c1: String(inp.c1 ?? ''),
      c1Unit: (u.c1Unit as ConcUnit) || 'M',
      v1: String(inp.v1 ?? ''),
      v1Unit: (u.v1Unit as VolumeUnit) || 'mL',
      c2: String(inp.c2 ?? ''),
      c2Unit: (u.c2Unit as ConcUnit) || 'mM',
      v2: String(inp.v2 ?? ''),
      v2Unit: (u.v2Unit as VolumeUnit) || 'mL',
    };
    runDilution();
  } else if (pin.calcType === 'molarity') {
    ui.tab = 'solutions';
    ui.mol = {
      formula: String(inp.formula ?? ''),
      mass: String(inp.mass ?? ''),
      massUnit: (u.massUnit as MassUnit) || 'g',
      molarMass: String(inp.molarMass ?? ''),
      volume: String(inp.volume ?? ''),
      volumeUnit: (u.volumeUnit as VolumeUnit) || 'mL',
      molarity: String(inp.molarity ?? ''),
      molarityUnit: (u.molarityUnit as ConcUnit) || 'M',
      solventKg: String(inp.solventKg ?? ''),
    };
    runMolarity();
  } else if (pin.calcType === 'buffer') {
    ui.tab = 'solutions';
    ui.buf = {
      pH: String(inp.pH ?? ''),
      pKa: String(inp.pKa ?? ''),
      baseConc: String(inp.baseConc ?? ''),
      baseUnit: (u.baseUnit as ConcUnit) || 'mM',
      acidConc: String(inp.acidConc ?? ''),
      acidUnit: (u.acidUnit as ConcUnit) || 'mM',
    };
    runBuffer();
  } else if (pin.calcType === 'gibbs') {
    ui.tab = 'thermo';
    ui.gibbs = {
      dG: String(inp.dG ?? ''),
      dGUnit: (u.dGUnit as EnergyUnit) || 'kJ/mol',
      dH: String(inp.dH ?? ''),
      dHUnit: (u.dHUnit as EnergyUnit) || 'kJ/mol',
      T: String(inp.T ?? ''),
      TUnit: (u.TUnit as TempUnit) || 'C',
      dS: String(inp.dS ?? ''),
      dSUnit: (u.dSUnit as EntropyUnit) || 'J/(mol·K)',
    };
    runGibbs();
  } else if (pin.calcType === 'equilibrium') {
    ui.tab = 'thermo';
    ui.eqK = {
      dG0: String(inp.dG0 ?? ''),
      dG0Unit: (u.dG0Unit as EnergyUnit) || 'kJ/mol',
      T: String(inp.T ?? ''),
      TUnit: (u.TUnit as TempUnit) || 'K',
      K: String(inp.K ?? ''),
    };
    runEquilibrium();
  } else if (pin.calcType === 'kinetics') {
    ui.tab = 'thermo';
    ui.kin = {
      order: (Number(inp.order ?? 1) as ReactionOrder) || 1,
      a0: String(inp.a0 ?? ''),
      at: String(inp.at ?? ''),
      k: String(inp.k ?? ''),
      t: String(inp.t ?? ''),
      timeUnit: (u.timeUnit as TimeUnit) || 'min',
    };
    runKinetics();
  } else if (pin.calcType === 'acid_base') {
    ui.tab = 'solutions';
    ui.ab = {
      mode: (['strong_acid', 'strong_base', 'weak_acid', 'weak_base'].includes(String(inp.mode))
        ? String(inp.mode)
        : 'weak_acid') as AcidBaseMode,
      concM: String(inp.concM ?? ''),
      pKa: String(inp.pKa ?? ''),
      tempC: String(inp.tempC ?? '25'),
    };
    runAcidBase();
  } else if (pin.calcType === 'titration') {
    ui.tab = 'solutions';
    ui.titr = {
      rawText: String(inp.rawText ?? ''),
    };
    runTitration();
  } else if (pin.calcType === 'beer_lambert') {
    ui.tab = 'solutions';
    ui.bl = {
      rawText: String(inp.rawText ?? ''),
      concUnit: String(u.concUnit ?? inp.concUnit ?? 'mM'),
      wavelengthNm: String(inp.wavelengthNm ?? ''),
      unknownAbs: String(inp.unknownAbs ?? ''),
    };
    runBeerLambert();
  } else if (pin.calcType === 'arrhenius') {
    ui.tab = 'thermo';
    ui.arr = {
      k1: String(inp.k1 ?? ''),
      T1: String(inp.T1 ?? ''),
      T1Unit: (u.T1Unit as TempUnit) || 'C',
      k2: String(inp.k2 ?? ''),
      T2: String(inp.T2 ?? ''),
      T2Unit: (u.T2Unit as TempUnit) || 'C',
      EaKJ: String(inp.EaKJ ?? ''),
    };
    runArrhenius();
  }

  activeBridge?.showToast?.(`Loaded "${pin.title}"`);
  render();
}

/* -------------------- Solver Runners -------------------- */
function runFormula(): void {
  try {
    ui.formulaResult = parseFormula(ui.formulaInput);
    ui.formulaError = null;
  } catch (err) {
    ui.formulaResult = null;
    ui.formulaError = err instanceof Error ? err.message : 'Invalid formula';
  }
}

function runBalance(): void {
  try {
    ui.balanced = balanceEquation(ui.eqInput);
    ui.eqError = null;
    ui.reactantAmounts = ui.balanced.reactants.map((_, idx) =>
      ui.reactantAmounts[idx] ?? { amount: '', unit: 'g' }
    );
    if (ui.targetProductIdx >= ui.balanced.products.length) {
      ui.targetProductIdx = 0;
    }
    ui.stoichResult = null;
    ui.stoichError = null;
  } catch (err) {
    ui.balanced = null;
    ui.stoichResult = null;
    ui.eqError = err instanceof Error ? err.message : 'Could not balance equation';
  }
}

function runStoich(): void {
  if (!ui.balanced) return;
  try {
    const rInputs: Array<ReactantAmountInput | null> = ui.balanced.reactants.map(
      (_, idx) => {
        const entry = ui.reactantAmounts[idx];
        const amt = entry ? numOrNull(entry.amount) : null;
        return amt !== null && amt > 0 ? { amount: amt, unit: entry.unit } : null;
      }
    );
    const actualVal = numOrNull(ui.actualYieldAmount);
    const actualInput =
      actualVal !== null ? { amount: actualVal, unit: ui.actualYieldUnit } : null;
    ui.stoichResult = computeStoichiometry(
      ui.balanced,
      rInputs,
      ui.targetProductIdx,
      actualInput
    );
    ui.stoichError = null;
  } catch (err) {
    ui.stoichResult = null;
    ui.stoichError = err instanceof Error ? err.message : 'Stoichiometry error';
  }
}

function runDilution(): void {
  try {
    const res = solveDilution({
      c1: numOrNull(ui.dil.c1),
      c1Unit: ui.dil.c1Unit,
      v1: numOrNull(ui.dil.v1),
      v1Unit: ui.dil.v1Unit,
      c2: numOrNull(ui.dil.c2),
      c2Unit: ui.dil.c2Unit,
      v2: numOrNull(ui.dil.v2),
      v2Unit: ui.dil.v2Unit,
    });
    const labels = {
      c1: `C₁ = ${fmtNum(res.c1)} ${ui.dil.c1Unit}`,
      v1: `V₁ = ${fmtNum(res.v1)} ${ui.dil.v1Unit}`,
      c2: `C₂ = ${fmtNum(res.c2)} ${ui.dil.c2Unit}`,
      v2: `V₂ = ${fmtNum(res.v2)} ${ui.dil.v2Unit}`,
    };
    ui.dilResultText = labels[res.solvedField];
    ui.dilExtra = [
      ['Dilution Factor', `${fmtNum(res.dilutionFactor)}×`],
      ['Solvent to Add', `${fmtNum(res.solventToAddL * 1000)} mL`],
    ];
    ui.dilError = null;
  } catch (err) {
    ui.dilResultText = null;
    ui.dilExtra = [];
    ui.dilError = err instanceof Error ? err.message : 'Dilution error';
  }
}

function runMolarity(): void {
  try {
    const res = solveMolarity({
      mass: numOrNull(ui.mol.mass),
      massUnit: ui.mol.massUnit,
      molarMass: numOrNull(ui.mol.molarMass),
      volume: numOrNull(ui.mol.volume),
      volumeUnit: ui.mol.volumeUnit,
      molarity: numOrNull(ui.mol.molarity),
      molarityUnit: ui.mol.molarityUnit,
      solventMassKg: numOrNull(ui.mol.solventKg),
    });
    const labels = {
      mass: `Mass = ${fmtNum(res.mass)} ${ui.mol.massUnit}`,
      molarMass: `MW = ${fmtNum(res.molarMass)} g/mol`,
      volume: `Volume = ${fmtNum(res.volume)} ${ui.mol.volumeUnit}`,
      molarity: `Molarity = ${fmtNum(res.molarity)} ${ui.mol.molarityUnit}`,
    };
    ui.molResultText = labels[res.solvedField];
    ui.molExtra = [
      ['Moles', `${fmtNum(res.moles)} mol`],
      ['ppm (mg/L)', `${fmtNum(res.ppmMgPerL)} ppm`],
      ['ppb (µg/L)', `${fmtNum(res.ppbUgPerL)} ppb`],
      ...(res.molalityMolPerKg !== null
        ? ([['Molality', `${fmtNum(res.molalityMolPerKg)} mol/kg`]] as Array<[string, string]>)
        : []),
    ];
    ui.molError = null;
  } catch (err) {
    ui.molResultText = null;
    ui.molExtra = [];
    ui.molError = err instanceof Error ? err.message : 'Molarity error';
  }
}

function runBuffer(): void {
  try {
    const res = solveBufferPH({
      pH: numOrNull(ui.buf.pH),
      pKa: numOrNull(ui.buf.pKa),
      baseConc: numOrNull(ui.buf.baseConc),
      baseUnit: ui.buf.baseUnit,
      acidConc: numOrNull(ui.buf.acidConc),
      acidUnit: ui.buf.acidUnit,
    });
    const labels = {
      pH: `pH = ${res.pH.toFixed(2)}`,
      pKa: `pKa = ${res.pKa.toFixed(2)}`,
      baseConc: `[A⁻] = ${fmtNum(res.baseConc)} ${ui.buf.baseUnit}`,
      acidConc: `[HA] = ${fmtNum(res.acidConc)} ${ui.buf.acidUnit}`,
    };
    ui.bufResultText = labels[res.solvedField];
    ui.bufExtra = [
      ['[A⁻]/[HA] Ratio', fmtNum(res.ratio)],
      ['Total Buffer', `${fmtNum(res.totalBufferM * 1000)} mM`],
    ];
    ui.bufWarnings = res.warnings;
    ui.bufError = null;
  } catch (err) {
    ui.bufResultText = null;
    ui.bufExtra = [];
    ui.bufWarnings = [];
    ui.bufError = err instanceof Error ? err.message : 'Buffer error';
  }
}

function runAcidBase(): void {
  try {
    const res = solveAcidBasePH({
      mode: ui.ab.mode,
      concM: numOrNull(ui.ab.concM) ?? 0,
      pKa: numOrNull(ui.ab.pKa),
      tempC: numOrNull(ui.ab.tempC),
    });
    ui.abResultText = `pH = ${res.pH.toFixed(2)}`;
    ui.abExtra = [
      ['pOH', res.pOH.toFixed(2)],
      ['[H⁺]', `${fmtNum(res.hConcM)} M`],
      ['[OH⁻]', `${fmtNum(res.ohConcM)} M`],
      ['pKw (T)', res.pKw.toFixed(2)],
      ['Ionized', `${res.percentIonized.toFixed(2)}%`],
    ];
    ui.abWarning = res.usedApproximationWarning;
    ui.abError = null;
  } catch (err) {
    ui.abResultText = null;
    ui.abExtra = [];
    ui.abWarning = null;
    ui.abError = err instanceof Error ? err.message : 'Acid/base error';
  }
}

function runTitration(): void {
  try {
    const parsed = parseXyPairsText(ui.titr.rawText).map((p) => ({
      volumeMl: p.x,
      pH: p.y,
    }));
    const res = analyzeTitrationSeries(parsed);
    ui.titrResultText = `V_eq ≈ ${res.equivalenceVolMl.toFixed(2)} mL (pH ${res.equivalencePH.toFixed(2)})`;
    ui.titrExtra = [
      ['Points', String(res.points.length)],
      ['Max ΔpH/ΔV', `${res.maxSlope.toFixed(2)} /mL`],
      ['V½', `${res.halfEquivalenceVolMl.toFixed(2)} mL`],
      ...(res.estimatedPka !== null
        ? ([['Est. pKa (V½)', res.estimatedPka.toFixed(2)]] as Array<[string, string]>)
        : []),
    ];
    ui.titrSvg = renderTitrationCurveSvg(res);
    ui.titrWarning = res.warning;
    ui.titrError = null;
  } catch (err) {
    ui.titrResultText = null;
    ui.titrExtra = [];
    ui.titrSvg = null;
    ui.titrWarning = null;
    ui.titrError = err instanceof Error ? err.message : 'Titration error';
  }
}

function runBeerLambert(): void {
  try {
    const parsed = parseXyPairsText(ui.bl.rawText).map((p) => ({
      conc: p.x,
      abs: p.y,
    }));
    const res = fitBeerLambert(parsed, numOrNull(ui.bl.unknownAbs));
    ui.blResultText =
      res.solvedUnknownConc !== null
        ? `Unknown = ${fmtNum(res.solvedUnknownConc)} ${ui.bl.concUnit}`
        : `Slope (ε·b) = ${fmtNum(res.slope)} ${ui.bl.concUnit}⁻¹`;
    ui.blExtra = [
      ['Slope (ε·b)', fmtNum(res.slope)],
      ['Intercept', fmtNum(res.intercept)],
      ['R²', res.rSquared.toFixed(5)],
      ...(ui.bl.wavelengthNm.trim()
        ? ([['λ', `${ui.bl.wavelengthNm.trim()} nm`]] as Array<[string, string]>)
        : []),
    ];
    ui.blSvg = renderBeerLambertSvg(res, ui.bl.concUnit || 'mM');
    ui.blWarning = res.warning;
    ui.blError = null;
  } catch (err) {
    ui.blResultText = null;
    ui.blExtra = [];
    ui.blSvg = null;
    ui.blWarning = null;
    ui.blError = err instanceof Error ? err.message : 'Beer-Lambert error';
  }
}

function renderCompoundResultsInner(): string {
  return `
    ${ui.cmpError ? `<div class="pc-hint" style="color:var(--text-sec)">${esc(ui.cmpError)}</div>` : ''}
    ${ui.cmpResults.length > 0 ? `
      <div style="display:grid;gap:8px;margin-top:8px">
        ${ui.cmpResults.slice(0, 6).map((c, idx) => `
          <div class="pc-stat" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div style="min-width:0;flex:1 1 180px">
              <div class="pc-stat-val" style="font-size:13px;overflow-wrap:anywhere">${esc(c.iupac_name)} (${esc(c.formula)})</div>
              <div class="pc-stat-lbl" style="overflow-wrap:anywhere">CAS ${esc(c.cas_number)} · MW ${c.molar_mass} g/mol${c.pka !== null ? ` · pKa ${c.pka}` : ''}${c.thermo?.dHf_kJ_mol !== undefined ? ` · ΔHf° ${c.thermo.dHf_kJ_mol} kJ/mol` : ''}</div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              <button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-mw" data-idx="${idx}">Use MW</button>
              ${c.pka !== null ? `<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-pka" data-idx="${idx}">Use pKa</button>` : ''}
              ${c.thermo?.dHf_kJ_mol !== undefined ? `<button type="button" class="pc-btn pc-btn--sm" data-action="apply-cmp-dhf" data-idx="${idx}">Use ΔHf°</button>` : ''}
              <button type="button" class="pc-btn pc-btn--sm" data-action="save-cmp-preset" data-idx="${idx}">+ Preset</button>
            </div>
          </div>
        `).join('')}
      </div>
    ` : ''}
  `;
}

function patchCompoundResultsDom(): void {
  const host = activeContainer?.querySelector<HTMLElement>('#pc-cmp-results');
  const btn = activeContainer?.querySelector<HTMLButtonElement>('#pc-cmp-btn');
  if (btn) {
    btn.disabled = ui.cmpBusy;
    btn.textContent = ui.cmpBusy ? 'Searching…' : 'Lookup';
  }
  if (!host) {
    render();
    return;
  }
  host.innerHTML = renderCompoundResultsInner();
  host.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    el.addEventListener('click', () => handleCompoundAction(el.dataset.action || '', Number(el.dataset.idx)));
  });
}

function handleCompoundAction(action: string, idx: number): void {
  const c = ui.cmpResults[idx];
  if (!c) return;
  if (action === 'apply-cmp-mw') {
    ui.formulaInput = c.formula;
    ui.mol.formula = c.formula;
    ui.mol.molarMass = String(c.molar_mass);
    runFormula();
    activeBridge?.showToast?.(`Loaded ${c.formula} (${c.molar_mass} g/mol)`);
    render();
  } else if (action === 'apply-cmp-pka' && c.pka !== null) {
    ui.buf.pKa = String(c.pka);
    ui.ab.pKa = String(c.pka);
    ui.tab = 'solutions';
    activeBridge?.showToast?.(`Loaded ${c.iupac_name} pKa ${c.pka}`);
    render();
  } else if (action === 'apply-cmp-dhf' && c.thermo?.dHf_kJ_mol !== undefined) {
    ui.gibbs.dH = String(c.thermo.dHf_kJ_mol);
    ui.gibbs.dHUnit = 'kJ/mol';
    ui.tab = 'thermo';
    activeBridge?.showToast?.(`Loaded ΔHf° = ${c.thermo.dHf_kJ_mol} kJ/mol`);
    render();
  } else if (action === 'save-cmp-preset') {
    const now = Date.now();
    const mwId = `rc_${c.id}_mw`;
    const nextConsts: Record<string, CustomConstant> = {
      ...(syncedState.customConstants || {}),
      [mwId]: {
        id: mwId,
        name: c.iupac_name,
        kind: 'reagent_mw',
        formula: c.formula,
        value: Number(c.molar_mass),
        unit: 'g/mol',
        updatedAt: now,
        deletedAt: null,
      },
    };
    if (c.pka !== null && Number.isFinite(c.pka)) {
      const pkaId = `rc_${c.id}_pka`;
      nextConsts[pkaId] = {
        id: pkaId,
        name: `${c.iupac_name} pKa`,
        kind: 'buffer_pka',
        formula: c.formula,
        value: Number(c.pka),
        unit: 'pKa',
        updatedAt: now,
        deletedAt: null,
      };
    }
    commitSynced((prev) => ({ ...prev, customConstants: nextConsts }));
    activeBridge?.showToast?.(`Saved "${c.iupac_name}" to offline presets`);
  }
}

async function runCompoundLookup(): Promise<void> {
  if (!activeBridge?.lookupCompounds) {
    ui.cmpError = 'Compound cache unavailable.';
    patchCompoundResultsDom();
    return;
  }
  const q = ui.cmpQuery.trim();
  if (!q) {
    ui.cmpError = 'Enter a formula (H2SO4), CAS (64-17-5), or IUPAC prefix (eth).';
    patchCompoundResultsDom();
    return;
  }
  ui.cmpBusy = true;
  ui.cmpError = null;
  patchCompoundResultsDom();
  try {
    ui.cmpResults = await activeBridge.lookupCompounds(q);
    if (ui.cmpResults.length === 0) {
      ui.cmpError = `No compounds matched "${q}" in D1 or offline cache.`;
    }
  } catch (err) {
    ui.cmpResults = [];
    ui.cmpError = err instanceof Error ? err.message : 'Compound lookup failed';
  } finally {
    ui.cmpBusy = false;
    patchCompoundResultsDom();
  }
}

function runGibbs(): void {
  try {
    const res = solveGibbs({
      dG: numOrNull(ui.gibbs.dG),
      dGUnit: ui.gibbs.dGUnit,
      dH: numOrNull(ui.gibbs.dH),
      dHUnit: ui.gibbs.dHUnit,
      T: numOrNull(ui.gibbs.T),
      TUnit: ui.gibbs.TUnit,
      dS: numOrNull(ui.gibbs.dS),
      dSUnit: ui.gibbs.dSUnit,
    });
    const labels = {
      dG: `ΔG = ${fmtNum(res.dG)} ${ui.gibbs.dGUnit}`,
      dH: `ΔH = ${fmtNum(res.dH)} ${ui.gibbs.dHUnit}`,
      T: `T = ${fmtNum(res.T)} ${ui.gibbs.TUnit}`,
      dS: `ΔS = ${fmtNum(res.dS)} ${ui.gibbs.dSUnit}`,
    };
    ui.gibbsResultText = labels[res.solvedField];
    ui.gibbsExtra = [
      ['Spontaneity', res.spontaneous ? 'Spontaneous (ΔG < 0)' : 'Non-spontaneous (ΔG ≥ 0)'],
      ['T (Kelvin)', `${res.TK.toFixed(2)} K`],
      ...(res.crossoverTK !== null
        ? ([['Crossover T_eq', `${res.crossoverTK.toFixed(1)} K (${res.crossoverTC!.toFixed(1)} °C)`]] as Array<[string, string]>)
        : []),
    ];
    ui.gibbsNote = res.quadrantNote;
    ui.gibbsError = null;
  } catch (err) {
    ui.gibbsResultText = null;
    ui.gibbsExtra = [];
    ui.gibbsNote = null;
    ui.gibbsError = err instanceof Error ? err.message : 'Gibbs error';
  }
}

function runEquilibrium(): void {
  try {
    const res = solveEquilibrium({
      dG0: numOrNull(ui.eqK.dG0),
      dG0Unit: ui.eqK.dG0Unit,
      T: numOrNull(ui.eqK.T),
      TUnit: ui.eqK.TUnit,
      K: numOrNull(ui.eqK.K),
    });
    const labels = {
      dG0: `ΔG° = ${fmtNum(res.dG0)} ${ui.eqK.dG0Unit}`,
      T: `T = ${fmtNum(res.T)} ${ui.eqK.TUnit}`,
      K: `K = ${fmtNum(res.K)}`,
    };
    ui.eqKResultText = labels[res.solvedField];
    ui.eqKExtra = [
      ['log₁₀(K)', res.log10K.toFixed(3)],
      ['Direction', res.favorability],
    ];
    ui.eqKError = null;
  } catch (err) {
    ui.eqKResultText = null;
    ui.eqKExtra = [];
    ui.eqKError = err instanceof Error ? err.message : 'Equilibrium error';
  }
}

function runKinetics(): void {
  try {
    const res = solveKinetics({
      order: ui.kin.order,
      a0: numOrNull(ui.kin.a0),
      at: numOrNull(ui.kin.at),
      k: numOrNull(ui.kin.k),
      t: numOrNull(ui.kin.t),
      timeUnit: ui.kin.timeUnit,
    });
    const labels = {
      a0: `[A]₀ = ${fmtNum(res.a0)} M`,
      at: `[A]_t = ${fmtNum(res.at)} M`,
      k: `k = ${fmtNum(res.k)} ${res.kUnitLabel}`,
      t: `t = ${fmtNum(res.t)} ${res.timeUnit}`,
    };
    ui.kinResultText = labels[res.solvedField];
    ui.kinExtra = [
      ['Half-Life t½', `${fmtNum(res.halfLife)} ${res.timeUnit}`],
      ['Remaining', `${res.percentRemaining.toFixed(1)}%`],
      ['k Units', res.kUnitLabel],
    ];
    ui.kinSvg = renderKineticsDecaySvg(res);
    const unitToMin = ui.kin.timeUnit === 'h' ? 60 : ui.kin.timeUnit === 's' ? 1 / 60 : 1;
    ui.kinHalfLifeMin = Math.min(240, Math.max(1, Math.round(res.halfLife * unitToMin)));
    ui.kinError = null;
  } catch (err) {
    ui.kinResultText = null;
    ui.kinExtra = [];
    ui.kinSvg = null;
    ui.kinHalfLifeMin = null;
    ui.kinError = err instanceof Error ? err.message : 'Kinetics error';
  }
}

function runArrhenius(): void {
  try {
    const res = solveArrhenius({
      k1: numOrNull(ui.arr.k1),
      T1: numOrNull(ui.arr.T1),
      T1Unit: ui.arr.T1Unit,
      k2: numOrNull(ui.arr.k2),
      T2: numOrNull(ui.arr.T2),
      T2Unit: ui.arr.T2Unit,
      EaKJ: numOrNull(ui.arr.EaKJ),
    });
    const labels = {
      EaKJ: `Ea = ${fmtNum(res.EaKJ)} kJ/mol`,
      k2: `k₂ = ${fmtNum(res.k2)}`,
      k1: `k₁ = ${fmtNum(res.k1)}`,
    };
    ui.arrResultText = labels[res.solvedField];
    ui.arrExtra = [
      ['Ea (J/mol)', `${fmtNum(res.EaJ)} J/mol`],
      ['Rate Ratio k₂/k₁', `${fmtNum(res.rateRatio)}×`],
    ];
    ui.arrError = null;
  } catch (err) {
    ui.arrResultText = null;
    ui.arrExtra = [];
    ui.arrError = err instanceof Error ? err.message : 'Arrhenius error';
  }
}

/* -------------------- Rendering -------------------- */
function renderOptions(values: string[], selected: string): string {
  return values
    .map(
      (v) =>
        `<option value="${esc(v)}"${v === selected ? ' selected' : ''}>${esc(v)}</option>`
    )
    .join('');
}

function renderStoichTab(): string {
  const customReagents = getActiveConstants().filter((c) => c.kind === 'reagent_mw');
  const fRes = ui.formulaResult;

  return `
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Compound Lookup (D1 + Offline Cache)</h3>
        <span class="pc-formula-tag">${typeof navigator !== 'undefined' && !navigator.onLine ? 'Offline cache' : 'MW · pKa · ΔHf°'}</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="cmpQuery" aria-label="Search compound by formula, CAS, or name" value="${esc(ui.cmpQuery)}" placeholder="H2SO4, 64-17-5, or eth" />
        <button type="button" id="pc-cmp-btn" class="pc-btn pc-btn--primary" data-action="run-cmp-lookup" ${ui.cmpBusy ? 'disabled' : ''}>${ui.cmpBusy ? 'Searching…' : 'Lookup'}</button>
      </div>
      <div id="pc-cmp-results">${renderCompoundResultsInner()}</div>
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Formula Parser &amp; Molar Mass</h3>
        <span class="pc-formula-tag">IUPAC 118</span>
      </div>
      <p class="pc-hint">Supports nested brackets, hydrates (CuSO4·5H2O), and coordination complexes ([Co(NH3)6]Cl3).</p>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="formulaInput" aria-label="Chemical formula" value="${esc(ui.formulaInput)}" placeholder="e.g. CuSO4·5H2O" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-formula">Parse</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="CuSO4·5H2O">CuSO4·5H2O</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="[Co(NH3)6]Cl3">[Co(NH3)6]Cl3</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="Ca3(PO4)2">Ca3(PO4)2</button>
        <button type="button" class="pc-chip" data-action="preset-formula" data-val="K4[Fe(CN)6]">K4[Fe(CN)6]</button>
        ${customReagents
          .map(
            (c) =>
              `<button type="button" class="pc-chip" data-action="preset-formula" data-val="${esc(c.formula || c.name)}">${esc(c.name)}</button>`
          )
          .join('')}
      </div>
      ${ui.formulaError ? `<div class="pc-error">${esc(ui.formulaError)}</div>` : ''}
      ${
        fRes
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${fRes.molarMass.toFixed(3)} g/mol</div>
          <div class="pc-table-wrap">
            <table class="pc-table">
              <thead><tr><th>Element</th><th>Count</th><th>Mass (g/mol)</th><th>Mass %</th></tr></thead>
              <tbody>
                ${fRes.breakdown
                  .map(
                    (el) =>
                      `<tr><td>${esc(el.symbol)} (${esc(el.name)})</td><td>${el.count}</td><td>${el.massContribution.toFixed(3)}</td><td>${el.massPercent.toFixed(2)}%</td></tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-formula">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-formula">Log to Notes</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="use-mw-molarity">Use in Molarity →</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Equation Balancer &amp; Limiting Reagent</h3>
        <span class="pc-formula-tag">Exact Rational RREF</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="eqInput" aria-label="Chemical equation" value="${esc(ui.eqInput)}" placeholder="e.g. Fe2O3 + CO -> Fe + CO2" />
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-balance">Balance</button>
      </div>
      <div class="pc-chip-row">
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="Fe2O3 + CO -> Fe + CO2">Fe2O3 + CO</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2">KMnO4 + HCl</button>
        <button type="button" class="pc-chip" data-action="preset-eq" data-val="C3H8 + O2 -> CO2 + H2O">C3H8 Combustion</button>
      </div>
      ${ui.eqError ? `<div class="pc-error">${esc(ui.eqError)}</div>` : ''}
      ${
        ui.balanced
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.balanced.formatted)}</div>
          <div class="pc-grid-2">
            ${ui.balanced.reactants
              .map(
                (r, idx) => `
              <div class="pc-field">
                <label class="pc-label">${r.coefficient} ${esc(r.formula)} (${r.parsed.molarMass.toFixed(2)} g/mol)</label>
                <div class="pc-input-group">
                  <input class="pc-input" data-reactant-amt="${idx}" value="${esc(ui.reactantAmounts[idx]?.amount ?? '')}" placeholder="amount" />
                  <select class="pc-select" data-reactant-unit="${idx}">${renderOptions(['g', 'mg', 'kg', 'mol', 'mmol'], ui.reactantAmounts[idx]?.unit ?? 'g')}</select>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="pc-grid-2">
            <div class="pc-field">
              <label class="pc-label">Target Product</label>
              <select class="pc-select" data-bind="targetProductIdx" style="width:100%">
                ${ui.balanced.products
                  .map(
                    (p, idx) =>
                      `<option value="${idx}"${idx === ui.targetProductIdx ? ' selected' : ''}>${p.coefficient} ${esc(p.formula)} (${p.parsed.molarMass.toFixed(2)} g/mol)</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="pc-field">
              <label class="pc-label">Actual Yield (optional for % yield)</label>
              <div class="pc-input-group">
                <input class="pc-input" data-bind="actualYieldAmount" value="${esc(ui.actualYieldAmount)}" placeholder="optional" />
                <select class="pc-select" data-bind="actualYieldUnit">${renderOptions(['g', 'mg', 'kg', 'mol', 'mmol'], ui.actualYieldUnit)}</select>
              </div>
              ${(() => {
                const balRows = (activeBridge?.getLabReadings?.() || []).filter((r) => ['g', 'mg', 'kg'].includes(r.unit));
                if (balRows.length === 0) return '';
                return `<select class="pc-select" data-action="pick-lab-yield" aria-label="Pick actual yield mass from Lab Readings" style="width:100%;margin-top:6px">
                  <option value="">Pick actual yield from Lab Readings…</option>
                  ${balRows.slice(0, 10).map((r) => `<option value="${r.value}|${esc(r.unit)}">${r.value} ${esc(r.unit)} · ${esc(r.sampleLabel || r.sessionTag)}</option>`).join('')}
                </select>`;
              })()}
            </div>
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--primary" data-action="run-stoich">Compute Yield</button>
          </div>
          ${ui.stoichError ? `<div class="pc-error">${esc(ui.stoichError)}</div>` : ''}
          ${
            ui.stoichResult
              ? `
            <div class="pc-result-grid">
              <div class="pc-stat"><div class="pc-stat-lbl">Limiting Reagent</div><div class="pc-stat-val">${esc(ui.stoichResult.limitingFormula)}</div></div>
              <div class="pc-stat"><div class="pc-stat-lbl">Theoretical Yield</div><div class="pc-stat-val">${fmtNum(ui.stoichResult.targetProduct.theoreticalYieldGrams)} g (${fmtNum(ui.stoichResult.targetProduct.theoreticalYieldMol)} mol)</div></div>
              ${
                ui.stoichResult.targetProduct.percentYield !== null
                  ? `<div class="pc-stat"><div class="pc-stat-lbl">Percent Yield</div><div class="pc-stat-val">${ui.stoichResult.targetProduct.percentYield.toFixed(1)}%</div></div>`
                  : ''
              }
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm" data-action="pin-stoich">Pin</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-stoich">Log to Notes</button>
            </div>
          `
              : ''
          }
        </div>
      `
          : ''
      }
    </section>
  `;
}

function renderSolutionsTab(): string {
  const customPkas = getActiveConstants().filter((c) => c.kind === 'buffer_pka');
  const customStocks = getActiveConstants().filter((c) => c.kind === 'stock_molarity');
  const customMws = getActiveConstants().filter((c) => c.kind === 'reagent_mw');

  return `
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Dilution Calculator</h3>
        <span class="pc-formula-tag">C₁V₁ = C₂V₂</span>
      </div>
      <p class="pc-hint">Leave any 1 of the 4 fields blank to solve for it.</p>
      ${
        customStocks.length > 0
          ? `<div class="pc-chip-row">${customStocks
              .map(
                (c) =>
                  `<button type="button" class="pc-chip" data-action="preset-stock" data-val="${c.value}" data-unit="${esc(c.unit || 'M')}">${esc(c.name)} (${c.value} ${esc(c.unit || 'M')})</button>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Stock C₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c1" value="${esc(ui.dil.c1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c1Unit">${renderOptions(['uM', 'mM', 'M'], ui.dil.c1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Stock Volume V₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v1" value="${esc(ui.dil.v1)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v1Unit">${renderOptions(['uL', 'mL', 'L'], ui.dil.v1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Target C₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.c2" value="${esc(ui.dil.c2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.c2Unit">${renderOptions(['uM', 'mM', 'M'], ui.dil.c2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Final Volume V₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="dil.v2" value="${esc(ui.dil.v2)}" placeholder="leave blank to solve" />
            <select class="pc-select" data-bind="dil.v2Unit">${renderOptions(['uL', 'mL', 'L'], ui.dil.v2Unit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-dil">Solve Dilution</button>
      </div>
      ${ui.dilError ? `<div class="pc-error">${esc(ui.dilError)}</div>` : ''}
      ${
        ui.dilResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.dilResultText)}</div>
          <div class="pc-result-grid">
            ${ui.dilExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-dil">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-dil">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Molarity, Molality &amp; ppm/ppb</h3>
        <span class="pc-formula-tag">M = (m / MW) / V</span>
      </div>
      <div class="pc-input-group">
        <input class="pc-input" data-bind="mol.formula" aria-label="Formula for molar mass lookup" value="${esc(ui.mol.formula)}" placeholder="Formula for MW lookup (e.g. NaCl)" />
        <button type="button" class="pc-btn" data-action="lookup-mol-mw">Fill MW</button>
      </div>
      ${
        customMws.length > 0
          ? `<div class="pc-chip-row">${customMws
              .map(
                (c) =>
                  `<button type="button" class="pc-chip" data-action="preset-mw" data-name="${esc(c.formula || c.name)}" data-val="${c.value}">${esc(c.name)} (${c.value} g/mol)</button>`
              )
              .join('')}</div>`
          : ''
      }
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Solute Mass</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.mass" value="${esc(ui.mol.mass)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.massUnit">${renderOptions(['ug', 'mg', 'g', 'kg'], ui.mol.massUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molar Mass (g/mol)</label>
          <input class="pc-input" data-bind="mol.molarMass" value="${esc(ui.mol.molarMass)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Solution Volume</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.volume" value="${esc(ui.mol.volume)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.volumeUnit">${renderOptions(['uL', 'mL', 'L'], ui.mol.volumeUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Molarity</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="mol.molarity" value="${esc(ui.mol.molarity)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="mol.molarityUnit">${renderOptions(['uM', 'mM', 'M'], ui.mol.molarityUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Solvent Mass (kg, optional for molality)</label>
          <input class="pc-input" data-bind="mol.solventKg" value="${esc(ui.mol.solventKg)}" placeholder="optional kg solvent" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-mol">Solve Molarity</button>
      </div>
      ${ui.molError ? `<div class="pc-error">${esc(ui.molError)}</div>` : ''}
      ${
        ui.molResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.molResultText)}</div>
          <div class="pc-result-grid">
            ${ui.molExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-mol">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-mol">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Buffer pH (Henderson-Hasselbalch)</h3>
        <span class="pc-formula-tag">pH = pKa + log([A⁻]/[HA])</span>
      </div>
      <div class="pc-field">
        <label class="pc-label">Bundled &amp; Custom Buffer pKa Presets</label>
        <select class="pc-select" data-action="pick-pka" style="width:100%">
          <option value="">Select a buffer preset to fill pKa…</option>
          ${COMMON_BUFFER_PKAS.map(
            (b) =>
              `<option value="${b.pKa}">${esc(b.label)} · pKa ${b.pKa.toFixed(2)} (${esc(b.acidFormula)}/${esc(b.baseFormula)})</option>`
          ).join('')}
          ${customPkas
            .map(
              (c) =>
                `<option value="${c.value}">Custom: ${esc(c.name)} · pKa ${c.value}</option>`
            )
            .join('')}
        </select>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Buffer pH</label>
          <input class="pc-input" data-bind="buf.pH" value="${esc(ui.buf.pH)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">pKa</label>
          <input class="pc-input" data-bind="buf.pKa" value="${esc(ui.buf.pKa)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Conjugate Base [A⁻]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.baseConc" value="${esc(ui.buf.baseConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.baseUnit">${renderOptions(['uM', 'mM', 'M'], ui.buf.baseUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Weak Acid [HA]</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="buf.acidConc" value="${esc(ui.buf.acidConc)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="buf.acidUnit">${renderOptions(['uM', 'mM', 'M'], ui.buf.acidUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-buf">Solve Buffer</button>
      </div>
      ${ui.bufError ? `<div class="pc-error">${esc(ui.bufError)}</div>` : ''}
      ${ui.bufWarnings.map((w) => `<div class="pc-warn">${esc(w)}</div>`).join('')}
      ${
        ui.bufResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.bufResultText)}</div>
          <div class="pc-result-grid">
            ${ui.bufExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-buf">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-buf">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Exact Acid / Base pH</h3>
        <span class="pc-formula-tag">Quadratic · pKw(T)</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">System Type</label>
          <select class="pc-select" data-bind="ab.mode" style="width:100%">
            <option value="strong_acid"${ui.ab.mode === 'strong_acid' ? ' selected' : ''}>Strong acid</option>
            <option value="strong_base"${ui.ab.mode === 'strong_base' ? ' selected' : ''}>Strong base</option>
            <option value="weak_acid"${ui.ab.mode === 'weak_acid' ? ' selected' : ''}>Weak acid (pKa)</option>
            <option value="weak_base"${ui.ab.mode === 'weak_base' ? ' selected' : ''}>Weak base (pKb)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration (M)</label>
          <input class="pc-input" data-bind="ab.concM" value="${esc(ui.ab.concM)}" placeholder="0.10" />
        </div>
        <div class="pc-field">
          <label class="pc-label">${ui.ab.mode === 'weak_base' ? 'pKb' : 'pKa'} (weak only)</label>
          <input class="pc-input" data-bind="ab.pKa" value="${esc(ui.ab.pKa)}" placeholder="4.76" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature (°C)</label>
          <input class="pc-input" data-bind="ab.tempC" value="${esc(ui.ab.tempC)}" placeholder="25" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-ab">Solve pH</button>
      </div>
      ${ui.abError ? `<div class="pc-error">${esc(ui.abError)}</div>` : ''}
      ${ui.abWarning ? `<div class="pc-warn">${esc(ui.abWarning)}</div>` : ''}
      ${ui.abResultText ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.abResultText)}</div>
          <div class="pc-result-grid">
            ${ui.abExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-ab">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-ab">Log to Notes</button>
          </div>
        </div>
      ` : ''}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Titration Curve Analyzer</h3>
        <span class="pc-formula-tag">ΔpH/ΔV · V_eq · pKa</span>
      </div>
      <div class="pc-field">
        <label class="pc-label">Volume (mL) and pH pairs (one per line)</label>
        <textarea class="pc-input" data-bind="titr.rawText" rows="5" style="min-height:96px;padding:8px 10px;resize:vertical;font-family:var(--font-mono);font-size:12px">${esc(ui.titr.rawText)}</textarea>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-titr">Analyze Titration</button>
      </div>
      ${ui.titrError ? `<div class="pc-error">${esc(ui.titrError)}</div>` : ''}
      ${ui.titrWarning ? `<div class="pc-warn">${esc(ui.titrWarning)}</div>` : ''}
      ${ui.titrResultText ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.titrResultText)}</div>
          <div class="pc-result-grid">
            ${ui.titrExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          ${ui.titrSvg || ''}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-titr">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-titr">Log to Notes</button>
          </div>
        </div>
      ` : ''}
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Beer-Lambert Calibration</h3>
        <span class="pc-formula-tag">A = ε·b·c</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Wavelength λ (nm)</label>
          <input class="pc-input" data-bind="bl.wavelengthNm" value="${esc(ui.bl.wavelengthNm)}" placeholder="540" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Unknown Abs (optional)</label>
          <input class="pc-input" data-bind="bl.unknownAbs" value="${esc(ui.bl.unknownAbs)}" placeholder="0.355" />
        </div>
      </div>
      <div class="pc-field">
        <label class="pc-label">Standards (conc, Abs per line) · Unit</label>
        <div style="display:grid;grid-template-columns:minmax(0,1fr) 82px;gap:8px;align-items:start">
          <textarea class="pc-input" data-bind="bl.rawText" rows="4" style="min-height:84px;padding:8px 10px;resize:vertical;font-family:var(--font-mono);font-size:12px">${esc(ui.bl.rawText)}</textarea>
          <select class="pc-select" data-bind="bl.concUnit">${renderOptions(['uM', 'mM', 'M'], ui.bl.concUnit)}</select>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-bl">Fit Calibration</button>
      </div>
      ${ui.blError ? `<div class="pc-error">${esc(ui.blError)}</div>` : ''}
      ${ui.blWarning ? `<div class="pc-warn">${esc(ui.blWarning)}</div>` : ''}
      ${ui.blResultText ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.blResultText)}</div>
          <div class="pc-result-grid">
            ${ui.blExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          ${ui.blSvg || ''}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-bl">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-bl">Log to Notes</button>
          </div>
        </div>
      ` : ''}
    </section>
  `;
}

function renderThermoTab(): string {
  return `
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Gibbs Free Energy</h3>
        <span class="pc-formula-tag">ΔG = ΔH − TΔS</span>
      </div>
      <p class="pc-hint">Auto-normalizes kJ/mol vs J/(mol·K) and °C vs K. Leave 1 field blank.</p>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">ΔG</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dG" value="${esc(ui.gibbs.dG)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dGUnit">${renderOptions(['kJ/mol', 'J/mol'], ui.gibbs.dGUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔH (Enthalpy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dH" value="${esc(ui.gibbs.dH)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dHUnit">${renderOptions(['kJ/mol', 'J/mol'], ui.gibbs.dHUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.T" value="${esc(ui.gibbs.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.TUnit">${renderOptions(['C', 'K'], ui.gibbs.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">ΔS (Entropy)</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="gibbs.dS" value="${esc(ui.gibbs.dS)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="gibbs.dSUnit">${renderOptions(['J/(mol·K)', 'kJ/(mol·K)'], ui.gibbs.dSUnit)}</select>
          </div>
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-gibbs">Solve Gibbs</button>
      </div>
      ${ui.gibbsError ? `<div class="pc-error">${esc(ui.gibbsError)}</div>` : ''}
      ${
        ui.gibbsResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.gibbsResultText)}</div>
          <div class="pc-result-grid">
            ${ui.gibbsExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          ${ui.gibbsNote ? `<p class="pc-hint" style="color:var(--text-sec)">${esc(ui.gibbsNote)}</p>` : ''}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-gibbs">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-gibbs">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Equilibrium Constant</h3>
        <span class="pc-formula-tag">ΔG° = −RT ln K</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">ΔG°</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="eqK.dG0" value="${esc(ui.eqK.dG0)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.dG0Unit">${renderOptions(['kJ/mol', 'J/mol'], ui.eqK.dG0Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="eqK.T" value="${esc(ui.eqK.T)}" placeholder="blank to solve" />
            <select class="pc-select" data-bind="eqK.TUnit">${renderOptions(['K', 'C'], ui.eqK.TUnit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Equilibrium Constant K</label>
          <input class="pc-input" data-bind="eqK.K" value="${esc(ui.eqK.K)}" placeholder="blank to solve (e.g. 1e5)" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-eqk">Solve Equilibrium</button>
      </div>
      ${ui.eqKError ? `<div class="pc-error">${esc(ui.eqKError)}</div>` : ''}
      ${
        ui.eqKResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.eqKResultText)}</div>
          <div class="pc-result-grid">
            ${ui.eqKExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-eqk">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-eqk">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Integrated Rate Laws &amp; Decay Curve</h3>
        <span class="pc-formula-tag">0th / 1st / 2nd Order</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Reaction Order</label>
          <select class="pc-select" data-bind="kin.order" style="width:100%">
            <option value="0"${ui.kin.order === 0 ? ' selected' : ''}>0th Order ([A] = [A]₀ − kt)</option>
            <option value="1"${ui.kin.order === 1 ? ' selected' : ''}>1st Order (ln[A] = ln[A]₀ − kt)</option>
            <option value="2"${ui.kin.order === 2 ? ' selected' : ''}>2nd Order (1/[A] = 1/[A]₀ + kt)</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Time Unit</label>
          <select class="pc-select" data-bind="kin.timeUnit" style="width:100%">${renderOptions(['s', 'min', 'h'], ui.kin.timeUnit)}</select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Initial [A]₀ (M)</label>
          <input class="pc-input" data-bind="kin.a0" value="${esc(ui.kin.a0)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Concentration [A]_t (M)</label>
          <input class="pc-input" data-bind="kin.at" value="${esc(ui.kin.at)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k</label>
          <input class="pc-input" data-bind="kin.k" value="${esc(ui.kin.k)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Elapsed Time t (${esc(ui.kin.timeUnit)})</label>
          <input class="pc-input" data-bind="kin.t" value="${esc(ui.kin.t)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-kin">Solve Kinetics</button>
      </div>
      ${ui.kinError ? `<div class="pc-error">${esc(ui.kinError)}</div>` : ''}
      ${
        ui.kinResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.kinResultText)}</div>
          <div class="pc-result-grid">
            ${ui.kinExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          ${ui.kinSvg || ''}
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-kin">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-kin">Log to Notes</button>
            ${ui.kinHalfLifeMin && activeBridge?.startLabTimer ? `<button type="button" class="pc-btn pc-btn--sm" data-action="start-kin-timer">Start t½ Timer (${ui.kinHalfLifeMin}m)</button>` : ''}
          </div>
        </div>
      `
          : ''
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Two-Point Arrhenius Equation</h3>
        <span class="pc-formula-tag">ln(k₂/k₁) = (Ea/R)(1/T₁ − 1/T₂)</span>
      </div>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Rate Constant k₁</label>
          <input class="pc-input" data-bind="arr.k1" value="${esc(ui.arr.k1)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₁</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T1" value="${esc(ui.arr.T1)}" />
            <select class="pc-select" data-bind="arr.T1Unit">${renderOptions(['C', 'K'], ui.arr.T1Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Rate Constant k₂</label>
          <input class="pc-input" data-bind="arr.k2" value="${esc(ui.arr.k2)}" placeholder="blank to solve" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Temperature T₂</label>
          <div class="pc-input-group">
            <input class="pc-input" data-bind="arr.T2" value="${esc(ui.arr.T2)}" />
            <select class="pc-select" data-bind="arr.T2Unit">${renderOptions(['C', 'K'], ui.arr.T2Unit)}</select>
          </div>
        </div>
        <div class="pc-field">
          <label class="pc-label">Activation Energy Ea (kJ/mol)</label>
          <input class="pc-input" data-bind="arr.EaKJ" value="${esc(ui.arr.EaKJ)}" placeholder="blank to solve" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="run-arr">Solve Arrhenius</button>
      </div>
      ${ui.arrError ? `<div class="pc-error">${esc(ui.arrError)}</div>` : ''}
      ${
        ui.arrResultText
          ? `
        <div class="pc-result">
          <div class="pc-result-main">${esc(ui.arrResultText)}</div>
          <div class="pc-result-grid">
            ${ui.arrExtra.map(([k, v]) => `<div class="pc-stat"><div class="pc-stat-lbl">${esc(k)}</div><div class="pc-stat-val">${esc(v)}</div></div>`).join('')}
          </div>
          <div class="pc-actions">
            <button type="button" class="pc-btn pc-btn--sm" data-action="pin-arr">Pin</button>
            <button type="button" class="pc-btn pc-btn--sm" data-action="log-arr">Log to Notes</button>
          </div>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function renderPinnedTab(): string {
  const pins = getActivePins();
  const consts = getActiveConstants();

  return `
    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Pinned Lab Calculations</h3>
        <span class="pc-formula-tag">Synced · Schema v2</span>
      </div>
      <p class="pc-hint">Tap Open to reload any calculation live into its calculator with all inputs and units restored.</p>
      ${
        pins.length === 0
          ? '<p class="pc-hint">No pinned calculations yet. Solve any formula, dilution, buffer, or kinetics calculation and tap Pin.</p>'
          : pins
              .map(
                (p) => `
          <div class="pc-list-item">
            <div style="min-width:0;flex:1">
              <div style="font-weight:600;font-size:13px;color:var(--text)">${esc(p.title)}</div>
              <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald);margin-top:2px">${esc(p.resultSummary)}</div>
              <div style="font-size:11px;color:var(--text-muted);margin-top:2px">${esc(p.calcType)} · ${new Date(p.updatedAt).toLocaleString()}</div>
            </div>
            <div class="pc-actions">
              <button type="button" class="pc-btn pc-btn--sm pc-btn--primary" data-action="open-pin" data-id="${esc(p.id)}">Open</button>
              <button type="button" class="pc-btn pc-btn--sm" data-action="log-pin" data-id="${esc(p.id)}">Log</button>
              <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-pin" data-id="${esc(p.id)}">Delete</button>
            </div>
          </div>
        `
              )
              .join('')
      }
    </section>

    <section class="pc-card">
      <div class="pc-card-head">
        <h3 class="pc-card-title">Custom Reagents &amp; Constants</h3>
        <span class="pc-formula-tag">Quick-Picks</span>
      </div>
      <p class="pc-hint">Save frequently used lab reagents (MW, stock M, or buffer pKa) to surface them as one-tap quick-picks.</p>
      <div class="pc-grid-2">
        <div class="pc-field">
          <label class="pc-label">Name</label>
          <input class="pc-input" data-bind="newConstName" value="${esc(ui.newConstName)}" placeholder="e.g. EDTA Stock" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Type</label>
          <select class="pc-select" data-bind="newConstKind" style="width:100%">
            <option value="reagent_mw"${ui.newConstKind === 'reagent_mw' ? ' selected' : ''}>Reagent Molar Mass (g/mol)</option>
            <option value="stock_molarity"${ui.newConstKind === 'stock_molarity' ? ' selected' : ''}>Stock Concentration (M)</option>
            <option value="buffer_pka"${ui.newConstKind === 'buffer_pka' ? ' selected' : ''}>Custom Buffer pKa</option>
          </select>
        </div>
        <div class="pc-field">
          <label class="pc-label">Formula (optional)</label>
          <input class="pc-input" data-bind="newConstFormula" value="${esc(ui.newConstFormula)}" placeholder="e.g. C10H16N2O8" />
        </div>
        <div class="pc-field">
          <label class="pc-label">Numeric Value</label>
          <input class="pc-input" data-bind="newConstValue" value="${esc(ui.newConstValue)}" placeholder="e.g. 292.24" />
        </div>
      </div>
      <div class="pc-actions">
        <button type="button" class="pc-btn pc-btn--primary" data-action="add-const">Add Reagent Preset</button>
      </div>
      ${consts
        .map(
          (c) => `
        <div class="pc-list-item">
          <div>
            <div style="font-weight:600;font-size:13px">${esc(c.name)} ${c.formula ? `<span style="color:var(--text-muted);font-family:var(--font-mono)">(${esc(c.formula)})</span>` : ''}</div>
            <div style="font-family:var(--font-mono);font-size:12px;color:var(--emerald)">${c.value} ${esc(c.unit)} · ${esc(c.kind)}</div>
          </div>
          <button type="button" class="pc-btn pc-btn--sm pc-btn--danger" data-action="del-const" data-id="${esc(c.id)}">Remove</button>
        </div>
      `
        )
        .join('')}
    </section>
  `;
}

function setNestedField(path: string, value: string): void {
  if (path === 'cmpQuery') ui.cmpQuery = value;
  else if (path === 'formulaInput') ui.formulaInput = value;
  else if (path === 'eqInput') ui.eqInput = value;
  else if (path === 'targetProductIdx') ui.targetProductIdx = Number(value) || 0;
  else if (path === 'actualYieldAmount') ui.actualYieldAmount = value;
  else if (path === 'actualYieldUnit') ui.actualYieldUnit = value as AmountUnit;
  else if (path === 'newConstName') ui.newConstName = value;
  else if (path === 'newConstKind') ui.newConstKind = value as CustomConstant['kind'];
  else if (path === 'newConstFormula') ui.newConstFormula = value;
  else if (path === 'newConstValue') ui.newConstValue = value;
  else if (path.startsWith('dil.')) (ui.dil as Record<string, string>)[path.slice(4)] = value;
  else if (path.startsWith('mol.')) (ui.mol as Record<string, string>)[path.slice(4)] = value;
  else if (path.startsWith('buf.')) (ui.buf as Record<string, string>)[path.slice(4)] = value;
  else if (path.startsWith('ab.')) {
    const k = path.slice(3);
    if (k === 'mode') ui.ab.mode = value as AcidBaseMode;
    else (ui.ab as Record<string, string>)[k] = value;
  } else if (path.startsWith('titr.')) {
    (ui.titr as Record<string, string>)[path.slice(5)] = value;
  } else if (path.startsWith('bl.')) {
    (ui.bl as Record<string, string>)[path.slice(3)] = value;
  } else if (path.startsWith('gibbs.')) (ui.gibbs as Record<string, string>)[path.slice(6)] = value;
  else if (path.startsWith('eqK.')) (ui.eqK as Record<string, string>)[path.slice(4)] = value;
  else if (path.startsWith('kin.')) {
    const k = path.slice(4);
    if (k === 'order') ui.kin.order = Number(value) as ReactionOrder;
    else (ui.kin as Record<string, string | number>)[k] = value;
  } else if (path.startsWith('arr.')) {
    (ui.arr as Record<string, string>)[path.slice(4)] = value;
  }
}

function render(): void {
  if (!activeContainer) return;
  const pinCount = getActivePins().length;
  const activeExp = activeBridge?.getActiveExperiment?.() ?? null;
  let body = '';
  if (ui.tab === 'stoich') body = renderStoichTab();
  else if (ui.tab === 'solutions') body = renderSolutionsTab();
  else if (ui.tab === 'thermo') body = renderThermoTab();
  else body = renderPinnedTab();

  activeContainer.innerHTML = `
    <div id="pchem-root">
      ${
        activeExp
          ? `<div class="pc-hint" style="display:flex;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;background:var(--bg-card);border:1px solid var(--border)"><span class="pc-badge">Active run</span><span style="color:var(--text);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(activeExp.title)}</span><span style="margin-left:auto;font-size:11px;color:var(--text-muted)">Pins auto-link</span></div>`
          : ''
      }
      ${
        ui.transferNote
          ? `<div class="pc-transfer-banner"><span>From Lab Scanner: ${esc(ui.transferNote)}</span><button type="button" class="pc-btn pc-btn--sm" data-action="dismiss-transfer">Dismiss</button></div>`
          : ''
      }
      <div class="pc-tabs" role="tablist" aria-label="Physical Chemistry tools">
        <button type="button" role="tab" aria-selected="${ui.tab === 'stoich'}" class="pc-tab ${ui.tab === 'stoich' ? 'active' : ''}" data-action="set-tab" data-tab="stoich">Stoich</button>
        <button type="button" role="tab" aria-selected="${ui.tab === 'solutions'}" class="pc-tab ${ui.tab === 'solutions' ? 'active' : ''}" data-action="set-tab" data-tab="solutions">Solutions</button>
        <button type="button" role="tab" aria-selected="${ui.tab === 'thermo'}" class="pc-tab ${ui.tab === 'thermo' ? 'active' : ''}" data-action="set-tab" data-tab="thermo">Thermo</button>
        <button type="button" role="tab" aria-selected="${ui.tab === 'pinned'}" class="pc-tab ${ui.tab === 'pinned' ? 'active' : ''}" data-action="set-tab" data-tab="pinned">Pinned ${pinCount > 0 ? `<span class="pc-badge">${pinCount}</span>` : ''}</button>
      </div>
      ${body}
    </div>
  `;

  associateFormLabels(activeContainer);
  bindEvents(activeContainer);
}

function associateFormLabels(root: HTMLElement): void {
  let seq = 0;
  root.querySelectorAll<HTMLElement>('.pc-field').forEach((field) => {
    const label = field.querySelector<HTMLLabelElement>('label.pc-label');
    const controls = Array.from(
      field.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select')
    );
    if (!controls.length) return;
    const labelText = label?.textContent?.trim() || 'Field';
    const primary = controls[0];
    if (!primary.id) {
      primary.id = `pc-ctl-${++seq}`;
    }
    if (!primary.name) {
      primary.name = primary.dataset.bind || primary.id;
    }
    if (label && !label.htmlFor) {
      label.htmlFor = primary.id;
    }
    for (let i = 1; i < controls.length; i++) {
      const aux = controls[i];
      if (!aux.id) aux.id = `pc-ctl-${++seq}`;
      if (!aux.name) aux.name = aux.dataset.bind || aux.id;
      if (!aux.getAttribute('aria-label')) {
        aux.setAttribute(
          'aria-label',
          aux.tagName === 'SELECT' ? `${labelText} unit` : labelText
        );
      }
    }
  });

  root.querySelectorAll<HTMLInputElement | HTMLSelectElement>('input, select').forEach((ctl) => {
    if (!ctl.id) ctl.id = `pc-ctl-${++seq}`;
    if (!ctl.name) ctl.name = ctl.dataset.bind || ctl.id;
    const hasForLabel = Boolean(root.querySelector(`label[for="${ctl.id}"]`));
    if (!hasForLabel && !ctl.getAttribute('aria-label')) {
      const cardTitle = ctl.closest('.pc-card')?.querySelector('.pc-card-title')?.textContent?.trim();
      const fallback =
        (ctl instanceof HTMLInputElement && ctl.placeholder) ||
        cardTitle ||
        ctl.dataset.bind ||
        'Input';
      ctl.setAttribute('aria-label', fallback);
    }
  });
}

function bindEvents(root: HTMLElement): void {
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[data-bind]').forEach((el) => {
    const evt = el.tagName === 'SELECT' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      setNestedField(el.dataset.bind!, el.value);
    });
    if (el.tagName === 'INPUT') {
      const bindPath = el.dataset.bind;
      if (bindPath === 'cmpQuery' || bindPath === 'formulaInput' || bindPath === 'eqInput') {
        el.addEventListener('keydown', (e) => {
          if ((e as KeyboardEvent).key !== 'Enter') return;
          e.preventDefault();
          if (bindPath === 'cmpQuery') void runCompoundLookup();
          else if (bindPath === 'formulaInput') {
            runFormula();
            render();
          } else if (bindPath === 'eqInput') {
            runBalance();
            render();
          }
        });
      }
    }
  });

  root.querySelector<HTMLSelectElement>('[data-action="pick-lab-yield"]')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value;
    if (val) {
      const [num, unit] = val.split('|');
      ui.actualYieldAmount = num;
      if (['g', 'mg', 'kg'].includes(unit)) ui.actualYieldUnit = unit as AmountUnit;
      render();
    }
  });

  root.querySelectorAll<HTMLInputElement>('[data-reactant-amt]').forEach((el) => {
    el.addEventListener('input', () => {
      const idx = Number(el.dataset.reactantAmt);
      if (ui.reactantAmounts[idx]) ui.reactantAmounts[idx].amount = el.value;
    });
  });

  root.querySelectorAll<HTMLSelectElement>('[data-reactant-unit]').forEach((el) => {
    el.addEventListener('change', () => {
      const idx = Number(el.dataset.reactantUnit);
      if (ui.reactantAmounts[idx]) ui.reactantAmounts[idx].unit = el.value as AmountUnit;
    });
  });

  root.querySelector<HTMLSelectElement>('[data-action="pick-pka"]')?.addEventListener('change', (e) => {
    const val = (e.target as HTMLSelectElement).value;
    if (val) {
      ui.buf.pKa = val;
      render();
    }
  });

  root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
    if (el.tagName === 'SELECT') return;
    el.addEventListener('click', () => {
      const action = el.dataset.action;
      if (action === 'set-tab') {
        ui.tab = (el.dataset.tab as PchemTab) || 'stoich';
        render();
      } else if (action === 'dismiss-transfer') {
        ui.transferNote = null;
        render();
      } else if (action === 'preset-formula') {
        ui.formulaInput = el.dataset.val || '';
        runFormula();
        render();
      } else if (action === 'run-formula') {
        runFormula();
        render();
      } else if (action === 'pin-formula' && ui.formulaResult) {
        savePin(
          'formula',
          `MW: ${ui.formulaResult.input}`,
          { formula: ui.formulaResult.input },
          {},
          `${ui.formulaResult.molarMass.toFixed(3)} g/mol`
        );
      } else if (action === 'log-formula' && ui.formulaResult) {
        logCalculationMarkdown(
          `Molar Mass (${ui.formulaResult.input})`,
          `${ui.formulaResult.molarMass.toFixed(3)} g/mol`,
          ui.formulaResult.breakdown.map((b) => [
            b.symbol,
            `${b.count} atoms · ${b.massPercent.toFixed(2)}%`,
          ])
        );
      } else if (action === 'use-mw-molarity' && ui.formulaResult) {
        ui.mol.formula = ui.formulaResult.input;
        ui.mol.molarMass = ui.formulaResult.molarMass.toFixed(3);
        ui.tab = 'solutions';
        render();
      } else if (action === 'preset-eq') {
        ui.eqInput = el.dataset.val || '';
        runBalance();
        render();
      } else if (action === 'run-balance') {
        runBalance();
        render();
      } else if (action === 'run-stoich') {
        runStoich();
        render();
      } else if (action === 'pin-stoich' && ui.balanced && ui.stoichResult) {
        const inputs: Record<string, string | number | null> = {
          equation: ui.balanced.formatted,
          targetProductIdx: ui.targetProductIdx,
          actualYieldAmount: ui.actualYieldAmount,
        };
        const units: Record<string, string> = {
          actualYieldUnit: ui.actualYieldUnit,
        };
        ui.reactantAmounts.forEach((r, idx) => {
          inputs[`r_${idx}`] = r.amount;
          units[`r_${idx}`] = r.unit;
        });
        savePin(
          'stoichiometry',
          `Yield: ${ui.stoichResult.targetProduct.formula}`,
          inputs,
          units,
          `Limiting: ${ui.stoichResult.limitingFormula} · Theo: ${fmtNum(ui.stoichResult.targetProduct.theoreticalYieldGrams)} g`
        );
      } else if (action === 'log-stoich' && ui.balanced && ui.stoichResult) {
        const tp = ui.stoichResult.targetProduct;
        logCalculationMarkdown(
          `Stoichiometry (${ui.balanced.formatted})`,
          `Theoretical ${tp.formula} = ${fmtNum(tp.theoreticalYieldGrams)} g (${fmtNum(tp.theoreticalYieldMol)} mol)`,
          [
            ['Limiting Reagent', ui.stoichResult.limitingFormula],
            ...(tp.percentYield !== null
              ? ([['Percent Yield', `${tp.percentYield.toFixed(1)}%`]] as Array<[string, string]>)
              : []),
          ]
        );
      } else if (action === 'preset-stock') {
        ui.dil.c1 = el.dataset.val || '';
        ui.dil.c1Unit = (el.dataset.unit as ConcUnit) || 'M';
        render();
      } else if (action === 'run-dil') {
        runDilution();
        render();
      } else if (action === 'pin-dil' && ui.dilResultText) {
        savePin(
          'dilution',
          `Dilution (${ui.dil.c1 || '?'}→${ui.dil.c2 || '?'})`,
          { c1: ui.dil.c1, v1: ui.dil.v1, c2: ui.dil.c2, v2: ui.dil.v2 },
          {
            c1Unit: ui.dil.c1Unit,
            v1Unit: ui.dil.v1Unit,
            c2Unit: ui.dil.c2Unit,
            v2Unit: ui.dil.v2Unit,
          },
          ui.dilResultText
        );
      } else if (action === 'log-dil' && ui.dilResultText) {
        logCalculationMarkdown('Dilution (C₁V₁ = C₂V₂)', ui.dilResultText, ui.dilExtra);
      } else if (action === 'lookup-mol-mw') {
        try {
          const parsed = parseFormula(ui.mol.formula);
          ui.mol.molarMass = parsed.molarMass.toFixed(3);
          ui.molError = null;
        } catch (err) {
          ui.molError = err instanceof Error ? err.message : 'Invalid formula';
        }
        render();
      } else if (action === 'preset-mw') {
        ui.mol.formula = el.dataset.name || '';
        ui.mol.molarMass = el.dataset.val || '';
        render();
      } else if (action === 'run-mol') {
        runMolarity();
        render();
      } else if (action === 'pin-mol' && ui.molResultText) {
        savePin(
          'molarity',
          `Molarity: ${ui.mol.formula || 'Solution'}`,
          {
            formula: ui.mol.formula,
            mass: ui.mol.mass,
            molarMass: ui.mol.molarMass,
            volume: ui.mol.volume,
            molarity: ui.mol.molarity,
            solventKg: ui.mol.solventKg,
          },
          {
            massUnit: ui.mol.massUnit,
            volumeUnit: ui.mol.volumeUnit,
            molarityUnit: ui.mol.molarityUnit,
          },
          ui.molResultText
        );
      } else if (action === 'log-mol' && ui.molResultText) {
        logCalculationMarkdown(
          `Molarity (${ui.mol.formula || 'Solution'})`,
          ui.molResultText,
          ui.molExtra
        );
      } else if (action === 'run-buf') {
        runBuffer();
        render();
      } else if (action === 'pin-buf' && ui.bufResultText) {
        savePin(
          'buffer',
          `Buffer (pKa ${ui.buf.pKa || '?'})`,
          {
            pH: ui.buf.pH,
            pKa: ui.buf.pKa,
            baseConc: ui.buf.baseConc,
            acidConc: ui.buf.acidConc,
          },
          { baseUnit: ui.buf.baseUnit, acidUnit: ui.buf.acidUnit },
          ui.bufResultText
        );
      } else if (action === 'log-buf' && ui.bufResultText) {
        logCalculationMarkdown('Buffer pH (Henderson-Hasselbalch)', ui.bufResultText, ui.bufExtra);
      } else if (action === 'run-gibbs') {
        runGibbs();
        render();
      } else if (action === 'pin-gibbs' && ui.gibbsResultText) {
        savePin(
          'gibbs',
          `Gibbs (${ui.gibbsResultText})`,
          {
            dG: ui.gibbs.dG,
            dH: ui.gibbs.dH,
            T: ui.gibbs.T,
            dS: ui.gibbs.dS,
          },
          {
            dGUnit: ui.gibbs.dGUnit,
            dHUnit: ui.gibbs.dHUnit,
            TUnit: ui.gibbs.TUnit,
            dSUnit: ui.gibbs.dSUnit,
          },
          ui.gibbsResultText
        );
      } else if (action === 'log-gibbs' && ui.gibbsResultText) {
        logCalculationMarkdown('Gibbs Free Energy', ui.gibbsResultText, ui.gibbsExtra);
      } else if (action === 'run-eqk') {
        runEquilibrium();
        render();
      } else if (action === 'pin-eqk' && ui.eqKResultText) {
        savePin(
          'equilibrium',
          `Equilibrium (${ui.eqKResultText})`,
          { dG0: ui.eqK.dG0, T: ui.eqK.T, K: ui.eqK.K },
          { dG0Unit: ui.eqK.dG0Unit, TUnit: ui.eqK.TUnit },
          ui.eqKResultText
        );
      } else if (action === 'log-eqk' && ui.eqKResultText) {
        logCalculationMarkdown('Equilibrium Constant', ui.eqKResultText, ui.eqKExtra);
      } else if (action === 'run-kin') {
        runKinetics();
        render();
      } else if (action === 'pin-kin' && ui.kinResultText) {
        savePin(
          'kinetics',
          `Order ${ui.kin.order} Kinetics`,
          {
            order: ui.kin.order,
            a0: ui.kin.a0,
            at: ui.kin.at,
            k: ui.kin.k,
            t: ui.kin.t,
          },
          { timeUnit: ui.kin.timeUnit },
          ui.kinResultText
        );
      } else if (action === 'log-kin' && ui.kinResultText) {
        logCalculationMarkdown(
          `Integrated Rate Law (Order ${ui.kin.order})`,
          ui.kinResultText,
          ui.kinExtra
        );
      } else if (action === 'run-cmp-lookup') {
        void runCompoundLookup();
      } else if (
        action === 'apply-cmp-mw' ||
        action === 'apply-cmp-pka' ||
        action === 'apply-cmp-dhf' ||
        action === 'save-cmp-preset'
      ) {
        handleCompoundAction(action, Number(el.dataset.idx));
      } else if (action === 'run-ab') {
        runAcidBase();
        render();
      } else if (action === 'pin-ab' && ui.abResultText) {
        savePin('acid_base', `Acid/Base (${ui.ab.mode.replace('_', ' ')})`, { ...ui.ab }, {}, ui.abResultText);
      } else if (action === 'log-ab' && ui.abResultText) {
        logCalculationMarkdown(`Acid/Base pH (${ui.ab.mode.replace('_', ' ')})`, ui.abResultText, ui.abExtra);
      } else if (action === 'run-titr') {
        runTitration();
        render();
      } else if (action === 'pin-titr' && ui.titrResultText) {
        savePin('titration', 'Titration Equivalence', { rawText: ui.titr.rawText }, {}, ui.titrResultText);
      } else if (action === 'log-titr' && ui.titrResultText) {
        logCalculationMarkdown('Titration Curve Analysis', ui.titrResultText, ui.titrExtra);
      } else if (action === 'run-bl') {
        runBeerLambert();
        render();
      } else if (action === 'pin-bl' && ui.blResultText) {
        savePin('beer_lambert', `Beer-Lambert (${ui.bl.wavelengthNm || 'spec'} nm)`, { ...ui.bl }, { concUnit: ui.bl.concUnit }, ui.blResultText);
      } else if (action === 'log-bl' && ui.blResultText) {
        logCalculationMarkdown('Beer-Lambert Calibration', ui.blResultText, ui.blExtra);
      } else if (action === 'start-kin-timer' && ui.kinHalfLifeMin) {
        activeBridge?.startLabTimer?.({ task: `Kinetics t½ (Order ${ui.kin.order})`, durationMin: ui.kinHalfLifeMin });
      } else if (action === 'run-arr') {
        runArrhenius();
        render();
      } else if (action === 'pin-arr' && ui.arrResultText) {
        savePin(
          'arrhenius',
          `Arrhenius (${ui.arrResultText})`,
          {
            k1: ui.arr.k1,
            T1: ui.arr.T1,
            k2: ui.arr.k2,
            T2: ui.arr.T2,
            EaKJ: ui.arr.EaKJ,
          },
          { T1Unit: ui.arr.T1Unit, T2Unit: ui.arr.T2Unit },
          ui.arrResultText
        );
      } else if (action === 'log-arr' && ui.arrResultText) {
        logCalculationMarkdown('Arrhenius Activation Energy', ui.arrResultText, ui.arrExtra);
      } else if (action === 'open-pin') {
        const pin = getActivePins().find((p) => p.id === el.dataset.id);
        if (pin) loadPinnedCalculation(pin);
      } else if (action === 'log-pin') {
        const pin = getActivePins().find((p) => p.id === el.dataset.id);
        if (pin) logCalculationMarkdown(pin.title, pin.resultSummary);
      } else if (action === 'del-pin') {
        const id = el.dataset.id;
        const now = Date.now();
        commitSynced((prev) => ({
          ...prev,
          pinnedCalcs: (prev.pinnedCalcs || []).map((p) =>
            p.id === id ? { ...p, deletedAt: now, updatedAt: now } : p
          ),
        }));
        render();
      } else if (action === 'add-const') {
        const name = ui.newConstName.trim();
        let val = numOrNull(ui.newConstValue);
        const formula = ui.newConstFormula.trim();
        if (!name) {
          activeBridge?.showToast?.('Enter a reagent/constant name');
          return;
        }
        if (val === null && ui.newConstKind === 'reagent_mw' && formula) {
          try {
            val = Number(parseFormula(formula).molarMass.toFixed(3));
          } catch {
            val = null;
          }
        }
        if (val === null || val <= 0) {
          activeBridge?.showToast?.('Enter a valid positive value (or formula for MW)');
          return;
        }
        const id = uid('rc');
        const unit =
          ui.newConstKind === 'reagent_mw'
            ? 'g/mol'
            : ui.newConstKind === 'stock_molarity'
              ? 'M'
              : 'pKa';
        const entry: CustomConstant = {
          id,
          name,
          kind: ui.newConstKind,
          formula,
          value: val,
          unit,
          updatedAt: Date.now(),
          deletedAt: null,
        };
        commitSynced((prev) => ({
          ...prev,
          customConstants: { ...(prev.customConstants || {}), [id]: entry },
        }));
        ui.newConstName = '';
        ui.newConstFormula = '';
        ui.newConstValue = '';
        activeBridge?.showToast?.(`Saved preset "${name}"`);
        render();
      } else if (action === 'del-const') {
        const id = el.dataset.id;
        if (!id) return;
        const now = Date.now();
        commitSynced((prev) => {
          const cur = prev.customConstants?.[id];
          if (!cur) return prev;
          return {
            ...prev,
            customConstants: {
              ...prev.customConstants,
              [id]: { ...cur, deletedAt: now, updatedAt: now },
            },
          };
        });
        render();
      }
    });
  });
}

/* -------------------- Standardized Stoich Module Contract -------------------- */
export function mount(container: HTMLElement, bridge: StoichHostBridge): void {
  unmount();
  activeContainer = container;
  activeBridge = bridge;
  syncedState = bridge.getModuleState?.() || { pinnedCalcs: [], customConstants: {} };
  unsubscribeBridge = bridge.subscribe?.((next) => {
    syncedState = next || { pinnedCalcs: [], customConstants: {} };
    if (ui.tab === 'pinned') render();
  }) ?? null;

  if (bridge.initialSubRoute && ['stoich', 'solutions', 'thermo', 'pinned'].includes(bridge.initialSubRoute)) {
    ui.tab = bridge.initialSubRoute as PchemTab;
  }
  render();
}

export function unmount(): void {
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
  if (['stoich', 'solutions', 'thermo', 'pinned'].includes(subRoute)) {
    ui.tab = subRoute as PchemTab;
    render();
  }
}

export function receiveTransfer(payload: unknown): void {
  if (!payload || typeof payload !== 'object') return;
  const p = payload as LabTransferPayload;

  if (p.kind === 'buffer') {
    ui.tab = 'solutions';
    if (p.pH !== null && p.pH !== undefined && Number.isFinite(p.pH)) ui.buf.pH = String(p.pH);
    if (p.pKa !== null && p.pKa !== undefined && Number.isFinite(p.pKa)) ui.buf.pKa = String(p.pKa);
    if (p.concUnit) {
      ui.buf.acidUnit = p.concUnit;
      ui.buf.baseUnit = p.concUnit;
    }
    if (p.acidConc !== null && p.acidConc !== undefined) ui.buf.acidConc = String(p.acidConc);
    if (p.baseConc !== null && p.baseConc !== undefined) ui.buf.baseConc = String(p.baseConc);
    if (p.pH !== null && p.pH !== undefined && p.pKa !== null && p.pKa !== undefined && p.acidConc && !p.baseConc) {
      ui.buf.baseConc = '';
    } else if (p.pH !== null && p.pH !== undefined && p.pKa !== null && p.pKa !== undefined && p.acidConc && p.baseConc) {
      ui.buf.pH = '';
    }
    runBuffer();
    const tempNote = p.tempC !== null && p.tempC !== undefined ? ` · ${p.tempC} °C` : '';
    ui.transferNote = `Loaded buffer data (${p.label || 'Lab note'}${tempNote}) into Henderson-Hasselbalch solver.`;
    render();
    return;
  }

  if (p.kind === 'titration' && Array.isArray(p.points) && p.points.length >= 2) {
    ui.tab = 'solutions';
    ui.titr.rawText = p.points.map((pt) => `${pt.volumeMl} mL  ${pt.pH}`).join('\n');
    runTitration();
    ui.transferNote = `Loaded ${p.points.length} titration points (${p.label || 'Lab note'}) into Titration Analyzer.`;
    render();
    return;
  }

  if (p.kind === 'beer_lambert' && Array.isArray(p.standards) && p.standards.length >= 2) {
    ui.tab = 'solutions';
    ui.bl.rawText = p.standards.map((s) => `${s.conc}  ${s.abs}`).join('\n');
    if (p.concUnit && ['uM', 'mM', 'M'].includes(p.concUnit)) ui.bl.concUnit = p.concUnit;
    if (p.wavelengthNm !== null && p.wavelengthNm !== undefined) ui.bl.wavelengthNm = String(p.wavelengthNm);
    if (p.unknownAbs !== null && p.unknownAbs !== undefined) ui.bl.unknownAbs = String(p.unknownAbs);
    runBeerLambert();
    ui.transferNote = `Loaded ${p.standards.length} calibration standards into Beer-Lambert curve.`;
    render();
    return;
  }

  if (p.kind === 'molarity') {
    ui.tab = 'solutions';
    if (p.mass !== null && p.mass !== undefined) ui.mol.mass = String(p.mass);
    if (p.massUnit) ui.mol.massUnit = p.massUnit;
    if (p.volume !== null && p.volume !== undefined) ui.mol.volume = String(p.volume);
    if (p.volumeUnit) ui.mol.volumeUnit = p.volumeUnit;
    if (p.formula) {
      ui.mol.formula = p.formula;
      try {
        ui.mol.molarMass = parseFormula(p.formula).molarMass.toFixed(3);
      } catch {}
    }
    ui.mol.molarity = '';
    runMolarity();
    ui.transferNote = `Loaded solution prep (${p.formula || p.label || 'Lab note'}) into Molarity calculator.`;
    render();
    return;
  }

  if (p.kind === 'dilution') {
    ui.tab = 'solutions';
    if (p.c1 !== null && p.c1 !== undefined) ui.dil.c1 = String(p.c1);
    if (p.c1Unit) ui.dil.c1Unit = p.c1Unit;
    if (p.v1 !== null && p.v1 !== undefined) ui.dil.v1 = String(p.v1);
    if (p.v1Unit) ui.dil.v1Unit = p.v1Unit;
    if (p.v2 !== null && p.v2 !== undefined) ui.dil.v2 = String(p.v2);
    if (p.v2Unit) ui.dil.v2Unit = p.v2Unit;
    ui.dil.c2 = p.c2 !== null && p.c2 !== undefined ? String(p.c2) : '';
    if (p.c2Unit) ui.dil.c2Unit = p.c2Unit;
    runDilution();
    ui.transferNote = `Loaded dilution (${p.label || 'Lab note'}) into C₁V₁ = C₂V₂ calculator.`;
    render();
    return;
  }

  if (p.kind === 'formula') {
    ui.tab = 'stoich';
    ui.formulaInput = p.formula;
    runFormula();
    ui.transferNote = `Parsed formula ${p.formula} from Lab Note.`;
    render();
    return;
  }

  if (p.kind === 'equation') {
    ui.tab = 'stoich';
    ui.eqInput = p.equation;
    runBalance();
    ui.transferNote = `Balanced equation from Lab Note.`;
    render();
    return;
  }

  if (!('value' in p) || !Number.isFinite(p.value)) return;
  const unit = String(p.unit || '').trim();
  const lowUnit = unit.toLowerCase();
  const label = p.sampleLabel ? `${p.sampleLabel}: ` : '';

  if (unit === 'g' || unit === 'mg' || unit === 'kg' || unit === 'ug' || unit === 'µg') {
    ui.tab = 'solutions';
    ui.mol.mass = String(p.value);
    ui.mol.massUnit = (unit === 'µg' ? 'ug' : unit) as MassUnit;
    ui.mol.molarity = '';
    ui.transferNote = `Loaded balance reading (${label}${p.value} ${unit}) into Molarity mass.`;
  } else if (lowUnit === 'ph') {
    ui.tab = 'solutions';
    ui.buf.pH = String(p.value);
    ui.buf.baseConc = '';
    if (p.tempC !== null && p.tempC !== undefined) ui.ab.tempC = String(p.tempC);
    const trisNote = p.tempC !== null && p.tempC !== undefined && Math.abs(p.tempC - 25) > 2
      ? ` (Temp ${p.tempC} °C — check Tris dpKa/dT ≈ −0.028/°C)`
      : '';
    ui.transferNote = `Loaded pH meter reading (${label}pH ${p.value}${trisNote}) into Buffer calculator.`;
  } else if (unit === 'mL' || unit === 'uL' || unit === 'µL' || unit === 'L') {
    ui.tab = 'solutions';
    ui.dil.v1 = String(p.value);
    ui.dil.v1Unit = (unit === 'µL' ? 'uL' : unit) as VolumeUnit;
    ui.transferNote = `Loaded volume (${label}${p.value} ${unit}) into Dilution V₁.`;
  } else if (unit === 'Abs' || unit === '%T') {
    ui.tab = 'solutions';
    ui.bl.unknownAbs = String(p.value);
    if (p.wavelengthNm !== null && p.wavelengthNm !== undefined) ui.bl.wavelengthNm = String(p.wavelengthNm);
    ui.transferNote = `Loaded spectrophotometer reading (${label}${p.value} ${unit}) into Beer-Lambert unknown.`;
  } else if (unit === '°C' || unit === 'C' || unit === 'K') {
    ui.tab = 'thermo';
    ui.gibbs.T = String(p.value);
    ui.gibbs.TUnit = unit === 'K' ? 'K' : 'C';
    ui.gibbs.dG = '';
    ui.transferNote = `Loaded temperature (${label}${p.value} ${unit}) into Gibbs calculator.`;
  } else {
    ui.transferNote = `Received lab reading: ${label}${p.value} ${unit}`;
  }
  render();
}

if (typeof window !== 'undefined') {
  const win = window as unknown as {
    StoichModules?: Record<string, unknown>;
  };
  win.StoichModules = win.StoichModules || {};
  win.StoichModules.pchem = { mount, unmount, setSubRoute, receiveTransfer };
}
