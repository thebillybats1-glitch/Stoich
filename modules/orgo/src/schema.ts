export type DeckId = 'sn2' | 'sn1' | 'e2' | 'e1' | 'addition' | 'eas';
export type StudyMode = 'watch' | 'practice' | 'exam';
export type ArrowElectronCount = 2 | 1;
export type BondStereo = 'none' | 'wedge' | 'dash';

export interface OrgoAtom {
  id: string;
  symbol: string;
  x: number; // Normalized 360x240 SVG viewBox
  y: number;
  charge?: number; // e.g., -1, +1
  implicitH?: number; // implicit hydrogens for valence validation
  label?: string; // display override (e.g., "CH3", "Et", "t-Bu", "Ph")
  showCarbon?: boolean;
  radical?: boolean; // unpaired 1e- dot
}

export interface OrgoBond {
  id: string;
  from: string;
  to: string;
  /** order: 0 with dashed: true represents an addressable forming-bond guide */
  order: 0 | 1 | 2 | 3 | 1.5;
  dashed?: boolean;
  stereo?: BondStereo;
  label?: string;
}

export interface OrgoLonePair {
  id: string;
  atomId: string;
  angleDeg: number; // placement angle around host atom (0 = right, 90 = down)
  label?: string;
}

export interface CurvedArrowSpec {
  fromId: string;
  toId: string;
  electronCount: ArrowElectronCount;
  label: string; // e.g., "lone pair on N5 → new bond C2–N5"
}

export interface CommonMistakeRule {
  fromId?: string;
  toId?: string;
  electronCount?: ArrowElectronCount;
  message: string;
}

export interface MechanismStep {
  id: string;
  title: string;
  prompt: string;
  atoms: OrgoAtom[];
  bonds: OrgoBond[];
  lonePairs: OrgoLonePair[];
  validArrows: CurvedArrowSpec[];
  hints: string[];
  commonMistakes: CommonMistakeRule[];
  explanation: string;
  isFinalProduct?: boolean;
}

export interface OutcomePrompt {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ReactionMechanism {
  id: string;
  deckId: DeckId;
  title: string;
  subtitle: string;
  equation: string;
  difficulty: 'core' | 'intermediate' | 'advanced';
  examTimeSec: number;
  steps: MechanismStep[];
  outcomePrompt?: OutcomePrompt;
}

export interface DeckMeta {
  id: DeckId;
  name: string;
  shortName: string;
  description: string;
}

export interface CardProgress {
  attempts: number;
  firstTryPasses: number;
  completions: number;
  bestTimeMs: number | null;
  updatedAt: number;
}

export interface Sm2CardSchedule {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string; // YYYY-MM-DD
  lastReviewedAt: number;
  updatedAt: number;
}

export interface OrgoSyncedState {
  deckProgress: Record<string, CardProgress>;
  sm2Schedule: Record<string, Sm2CardSchedule>;
}

export interface StoichHostBridge {
  moduleId?: string;
  getModuleState: () => OrgoSyncedState;
  saveModuleState: (next: OrgoSyncedState) => void;
  subscribe: (listener: (next: OrgoSyncedState) => void) => () => void;
  showToast?: (message: string) => void;
  addProtocolTask?: (text: string) => boolean;
  initialSubRoute?: string;
  onSubRouteChange?: (subRoute: string) => void;
}
