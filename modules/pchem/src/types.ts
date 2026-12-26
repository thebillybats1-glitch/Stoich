export type PchemCalcType =
  | 'formula'
  | 'stoichiometry'
  | 'dilution'
  | 'molarity'
  | 'buffer'
  | 'acid_base'
  | 'titration'
  | 'beer_lambert'
  | 'gibbs'
  | 'equilibrium'
  | 'kinetics'
  | 'arrhenius';

export interface PinnedCalc {
  id: string;
  calcType: PchemCalcType;
  title: string;
  inputs: Record<string, string | number | null>;
  units: Record<string, string>;
  resultSummary: string;
  note: string;
  experimentId?: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface CustomConstant {
  id: string;
  name: string;
  kind: 'reagent_mw' | 'stock_molarity' | 'buffer_pka';
  formula: string;
  value: number;
  unit: string;
  updatedAt: number;
  deletedAt: number | null;
}

export interface PchemSyncedState {
  pinnedCalcs: PinnedCalc[];
  customConstants: Record<string, CustomConstant>;
}

export interface LabReadingRef {
  id: string;
  value: number;
  unit: string;
  sampleLabel: string;
  sessionTag: string;
  instrumentType: string;
  tempC?: number | null;
  wavelengthNm?: number | null;
  timestamp: number;
}

export interface CompoundLookupItem {
  id: string;
  formula: string;
  iupac_name: string;
  cas_number: string;
  molar_mass: number;
  pka: number | null;
  bp_c: number | null;
  mp_c: number | null;
  density: number | null;
  thermo?: {
    state?: string;
    dHf_kJ_mol?: number;
    dGf_kJ_mol?: number;
    S0_J_mol_K?: number;
  } | null;
}

export type LabTransferPayload =
  | {
      kind?: 'reading';
      value: number;
      unit: string;
      sampleLabel?: string;
      instrumentType?: string;
      tempC?: number | null;
      wavelengthNm?: number | null;
    }
  | {
      kind: 'buffer';
      pH?: number | null;
      pKa?: number | null;
      baseConc?: number | null;
      acidConc?: number | null;
      concUnit?: 'uM' | 'mM' | 'M';
      label?: string;
      tempC?: number | null;
    }
  | {
      kind: 'molarity';
      mass?: number | null;
      massUnit?: 'ug' | 'mg' | 'g' | 'kg';
      volume?: number | null;
      volumeUnit?: 'uL' | 'mL' | 'L';
      formula?: string;
      label?: string;
    }
  | {
      kind: 'dilution';
      c1?: number | null;
      c1Unit?: 'uM' | 'mM' | 'M';
      v1?: number | null;
      v1Unit?: 'uL' | 'mL' | 'L';
      c2?: number | null;
      c2Unit?: 'uM' | 'mM' | 'M';
      v2?: number | null;
      v2Unit?: 'uL' | 'mL' | 'L';
      label?: string;
    }
  | {
      kind: 'titration';
      points: Array<{ volumeMl: number; pH: number }>;
      label?: string;
      tempC?: number | null;
    }
  | {
      kind: 'beer_lambert';
      wavelengthNm?: number | null;
      standards: Array<{ conc: number; abs: number }>;
      concUnit?: string;
      unknownAbs?: number | null;
      label?: string;
    }
  | { kind: 'formula'; formula: string }
  | { kind: 'equation'; equation: string };

export interface StoichHostBridge {
  moduleId?: string;
  getModuleState: () => PchemSyncedState;
  saveModuleState: (next: PchemSyncedState) => void;
  subscribe: (listener: (next: PchemSyncedState) => void) => () => void;
  showToast?: (message: string) => void;
  appendToTodayLabNote?: (markdown: string) => boolean;
  startLabTimer?: (opts: { task: string; durationMin: number }) => void;
  addProtocolTask?: (text: string) => boolean;
  getLabReadings?: () => LabReadingRef[];
  getActiveExperiment?: () => { id: string; title: string } | null;
  lookupCompounds?: (query: string) => Promise<CompoundLookupItem[]>;
  initialSubRoute?: string;
  onSubRouteChange?: (subRoute: string) => void;
}
