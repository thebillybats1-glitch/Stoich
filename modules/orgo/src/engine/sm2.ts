import type { CardProgress, Sm2CardSchedule, StudyMode } from '../schema';

export interface AutoGradeInput {
  mode: StudyMode;
  mistakes: number;
  hintsUsed: number;
  outcomeWrong: boolean;
  elapsedMs: number;
  examTimeLimitSec: number;
}

/**
 * Derive SM-2 review quality (0..5) from Practice/Exam performance.
 */
export function computeAutoSm2Quality(input: AutoGradeInput): number {
  const totalPenalties =
    input.mistakes + input.hintsUsed + (input.outcomeWrong ? 1 : 0);

  if (totalPenalties === 0) {
    const fastThresholdMs = input.examTimeLimitSec * 1000 * 0.6;
    if (input.mode === 'exam' && input.elapsedMs <= fastThresholdMs) {
      return 5; // Perfect + fast recall
    }
    return input.mode === 'exam' ? 5 : 4;
  }
  if (totalPenalties === 1) return 4;
  if (totalPenalties === 2) return 3;
  if (totalPenalties === 3) return 2;
  return 1;
}

function addDaysToDateKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  dt.setDate(dt.getDate() + days);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function todayDateKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Standard SuperMemo SM-2 schedule update (pure function).
 */
export function applySm2Review(
  prev: Sm2CardSchedule | undefined,
  qualityRaw: number,
  todayKey = todayDateKey(),
  nowMs = Date.now()
): Sm2CardSchedule {
  const q = Math.max(0, Math.min(5, Math.round(qualityRaw)));
  let easeFactor = prev?.easeFactor ?? 2.5;
  let repetitions = prev?.repetitions ?? 0;
  let intervalDays = prev?.intervalDays ?? 0;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    repetitions += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  easeFactor = Math.round(easeFactor * 100) / 100;

  return {
    easeFactor,
    intervalDays,
    repetitions,
    dueDate: addDaysToDateKey(todayKey, intervalDays),
    lastReviewedAt: nowMs,
    updatedAt: nowMs,
  };
}

export function updateCardProgress(
  prev: CardProgress | undefined,
  passedFirstTry: boolean,
  elapsedMs: number,
  nowMs = Date.now()
): CardProgress {
  const attempts = (prev?.attempts ?? 0) + 1;
  const completions = (prev?.completions ?? 0) + 1;
  const firstTryPasses = (prev?.firstTryPasses ?? 0) + (passedFirstTry ? 1 : 0);
  const prevBest = prev?.bestTimeMs ?? null;
  const bestTimeMs =
    elapsedMs > 0
      ? prevBest !== null
        ? Math.min(prevBest, Math.round(elapsedMs))
        : Math.round(elapsedMs)
      : prevBest;

  return {
    attempts,
    firstTryPasses,
    completions,
    bestTimeMs,
    updatedAt: nowMs,
  };
}
