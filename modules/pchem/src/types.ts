export type PchemCalcType =
  | 'formula'
  | 'stoichiometry'
  | 'dilution'
  | 'molarity'
  | 'buffer'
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

export interface LabTransferPayload {
  value: number;
  unit: string;
  sampleLabel?: string;
  instrumentType?: string;
}

export interface StoichHostBridge {
  moduleId?: string;
  getModuleState: () => PchemSyncedState;
  saveModuleState: (next: PchemSyncedState) => void;
  subscribe: (listener: (next: PchemSyncedState) => void) => () => void;
  showToast?: (message: string) => void;
  appendToTodayLabNote?: (markdown: string) => boolean;
  initialSubRoute?: string;
  onSubRouteChange?: (subRoute: string) => void;
}
