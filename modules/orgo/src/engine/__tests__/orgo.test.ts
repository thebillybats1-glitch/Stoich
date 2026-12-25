import { describe, expect, it } from 'vitest';
import { ALL_MECHANISMS, MECHANISM_BY_ID, ORGO_DECKS } from '../../data/decks';
import { checkStepArrows, validateReactionMechanism } from '../validator';
import {
  applySm2Review,
  computeAutoSm2Quality,
  updateCardProgress,
} from '../sm2';
import { formatArrowLabel, renderMechanismSvg } from '../../svg_canvas';

describe('Phase 3: Build-Time Declarative JSON Chemistry Validator', () => {
  it('ships 20 valid canonical mechanisms across all 6 core decks', () => {
    expect(ALL_MECHANISMS.length).toBe(20);
    expect(ORGO_DECKS.length).toBe(6);

    const uniqueIds = new Set(ALL_MECHANISMS.map((m) => m.id));
    expect(uniqueIds.size).toBe(20);

    for (const deck of ORGO_DECKS) {
      const count = ALL_MECHANISMS.filter((m) => m.deckId === deck.id).length;
      expect(count).toBeGreaterThanOrEqual(3);
    }
  });

  it('passes valence, coordinate bounds, endpoint integrity, and charge conservation for every mechanism', () => {
    const allIssues = ALL_MECHANISMS.flatMap((rxn) =>
      validateReactionMechanism(rxn)
    );
    expect(allIssues).toEqual([]);
  });

  it('includes dashed forming-bond guides (order: 0) and 1e- fish-hook radical arrows', () => {
    const hasFormingGuide = ALL_MECHANISMS.some((rxn) =>
      rxn.steps.some((s) => s.bonds.some((b) => b.order === 0 && b.dashed))
    );
    const hasFishHook = ALL_MECHANISMS.some((rxn) =>
      rxn.steps.some((s) => s.validArrows.some((a) => a.electronCount === 1))
    );
    expect(hasFormingGuide).toBe(true);
    expect(hasFishHook).toBe(true);
  });
});

describe('Phase 3: Curved-Arrow Validation & Error Diagnostics', () => {
  it('accepts concerted 3-arrow E2 mechanism regardless of arrow drawing order', () => {
    const e2 = MECHANISM_BY_ID['e2_eto_2bromobutane'];
    const step = e2.steps[0];
    const reversed = [...step.validArrows].reverse();
    const res = checkStepArrows(step, reversed);
    expect(res.correct).toBe(true);
    expect(res.matchedCount).toBe(3);
  });

  it('emits tailored feedback for 2e- vs 1e- arrow mismatch and reversed direction', () => {
    const rad = MECHANISM_BY_ID['add_hbr_peroxide_radical'];
    const radStep = rad.steps[0];
    const wrongType = radStep.validArrows.map((a) => ({
      ...a,
      electronCount: 2 as const,
    }));
    const radRes = checkStepArrows(radStep, wrongType);
    expect(radRes.correct).toBe(false);
    expect(radRes.feedback).toMatch(/fish-hook|1e/i);

    const sn2 = MECHANISM_BY_ID['sn2_cn_bromobutane'];
    const sn2Step = sn2.steps[0];
    const reversedDir = [
      {
        fromId: 'g_cc',
        toId: 'lp_c1',
        electronCount: 2 as const,
        label: 'reversed',
      },
      sn2Step.validArrows[1],
    ];
    const dirRes = checkStepArrows(sn2Step, reversedDir);
    expect(dirRes.correct).toBe(false);
    expect(dirRes.feedback).toMatch(/reversed/i);
  });
});

describe('Phase 3: SM-2 Spaced Repetition & SVG Renderer', () => {
  it('schedules intervals 1d -> 6d -> scaled EF and resets on q < 3', () => {
    const qPerfect = computeAutoSm2Quality({
      mode: 'exam',
      mistakes: 0,
      hintsUsed: 0,
      outcomeWrong: false,
      elapsedMs: 25_000,
      examTimeLimitSec: 90,
    });
    expect(qPerfect).toBe(5);

    const r1 = applySm2Review(undefined, 5, '2026-12-25', 1000);
    expect(r1.repetitions).toBe(1);
    expect(r1.intervalDays).toBe(1);
    expect(r1.dueDate).toBe('2026-12-26');

    const r2 = applySm2Review(r1, 4, '2026-12-26', 2000);
    expect(r2.repetitions).toBe(2);
    expect(r2.intervalDays).toBe(6);
    expect(r2.dueDate).toBe('2027-01-01');

    const r3 = applySm2Review(r2, 5, '2027-01-01', 3000);
    expect(r3.repetitions).toBe(3);
    expect(r3.intervalDays).toBeGreaterThanOrEqual(15);

    const reset = applySm2Review(r3, 1, '2027-01-20', 4000);
    expect(reset.repetitions).toBe(0);
    expect(reset.intervalDays).toBe(1);
    expect(reset.easeFactor).toBeGreaterThanOrEqual(1.3);

    const prog = updateCardProgress(undefined, true, 18000, 5000);
    expect(prog.firstTryPasses).toBe(1);
    expect(prog.bestTimeMs).toBe(18000);
  });

  it('renders 360x240 SVG with 2e/1e markers, >=40px hit targets, and readable labels', () => {
    const rxn = MECHANISM_BY_ID['sn2_cn_bromobutane'];
    const step = rxn.steps[0];
    const svg = renderMechanismSvg({
      step,
      arrows: step.validArrows,
      selectedSourceId: 'lp_c1',
      interactive: true,
      animateArrows: true,
    });
    expect(svg).toContain('viewBox="0 0 360 240"');
    expect(svg).toContain('orgo-arrow-2e');
    expect(svg).toContain('orgo-arrow-1e');
    expect(svg).toContain('r="20"');

    const lbl = formatArrowLabel(step, 'lp_c1', 'g_cc', 2);
    expect(lbl).toContain('lone pair');
    expect(lbl).toContain('→');
  });
});
