export type InstrumentType =
  | 'balance'
  | 'ph_meter'
  | 'spec'
  | 'thermometer'
  | 'burette'
  | 'other';

export interface LabReading {
  id: string;
  value: number;
  unit: string;
  instrumentType: InstrumentType;
  sampleLabel: string;
  sessionTag: string;
  wavelengthNm: number | null;
  tempC: number | null;
  source: 'ocr' | 'manual';
  note: string;
  experimentId?: string | null;
  timestamp: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface LabSyncedState {
  readings: LabReading[];
}

export interface StoichHostBridge {
  moduleId?: string;
  getModuleState: () => LabSyncedState;
  saveModuleState: (next: LabSyncedState) => void;
  subscribe: (listener: (next: LabSyncedState) => void) => () => void;
  showToast?: (message: string) => void;
  appendToTodayLabNote?: (markdown: string) => boolean;
  openModuleWithPayload?: (
    moduleId: string,
    subRoute?: string,
    payload?: unknown
  ) => void;
  startLabTimer?: (opts: { task: string; durationMin: number }) => void;
  addProtocolTask?: (text: string) => boolean;
  getActiveExperiment?: () => { id: string; title: string } | null;
  initialSubRoute?: string;
  onSubRouteChange?: (subRoute: string) => void;
}
