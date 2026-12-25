import type {
  CurvedArrowSpec,
  MechanismStep,
  ReactionMechanism,
} from '../schema';

export interface ValidationIssue {
  reactionId: string;
  stepId?: string;
  message: string;
}

const MAX_BONDS_BY_ELEMENT: Record<string, number> = {
  H: 1,
  C: 4,
  N: 4,
  O: 3,
  F: 1,
  Cl: 1,
  Br: 2, // allows cyclic bromonium ion (Br+)
  I: 2,
  S: 6,
  P: 5,
};

/**
 * Build-time chemistry & graph validator for declarative organic mechanism decks.
 * Checks coordinate bounds, unique addressable IDs, arrow endpoint integrity,
 * organic valence limits (e.g. no pentavalent C), and net formal charge conservation.
 */
export function validateReactionMechanism(
  rxn: ReactionMechanism
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!rxn.steps || rxn.steps.length < 2) {
    issues.push({
      reactionId: rxn.id,
      message: 'Mechanism must contain at least 1 interactive step + 1 product state.',
    });
    return issues;
  }

  const stepCharges: number[] = [];

  for (let sIdx = 0; sIdx < rxn.steps.length; sIdx++) {
    const step = rxn.steps[sIdx];
    const atomIds = new Set<string>();
    const bondIds = new Set<string>();
    const lpIds = new Set<string>();
    const allAddressable = new Set<string>();

    let netCharge = 0;

    for (const atom of step.atoms) {
      if (atomIds.has(atom.id)) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Duplicate atom id "${atom.id}".`,
        });
      }
      atomIds.add(atom.id);
      allAddressable.add(atom.id);

      if (atom.x < 10 || atom.x > 350 || atom.y < 10 || atom.y > 230) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Atom "${atom.id}" (${atom.x}, ${atom.y}) outside 360x240 safe bounds.`,
        });
      }
      netCharge += atom.charge ?? 0;
    }

    stepCharges.push(netCharge);

    // Track explicit bond order sums per atom (excluding order 0 forming-bond guides)
    const bondOrderSum = new Map<string, number>();
    for (const bond of step.bonds) {
      if (bondIds.has(bond.id) || allAddressable.has(bond.id)) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Duplicate/colliding bond id "${bond.id}".`,
        });
      }
      bondIds.add(bond.id);
      allAddressable.add(bond.id);

      if (!atomIds.has(bond.from) || !atomIds.has(bond.to)) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Bond "${bond.id}" references missing atom (${bond.from} -> ${bond.to}).`,
        });
      }

      if (bond.order > 0) {
        bondOrderSum.set(bond.from, (bondOrderSum.get(bond.from) ?? 0) + bond.order);
        bondOrderSum.set(bond.to, (bondOrderSum.get(bond.to) ?? 0) + bond.order);
      }
    }

    for (const lp of step.lonePairs) {
      if (lpIds.has(lp.id) || allAddressable.has(lp.id)) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Duplicate/colliding lone pair id "${lp.id}".`,
        });
      }
      lpIds.add(lp.id);
      allAddressable.add(lp.id);

      if (!atomIds.has(lp.atomId)) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Lone pair "${lp.id}" references missing atom "${lp.atomId}".`,
        });
      }
    }

    // Valence sanity checks (skip abbreviated group labels like R/Ph/Et/t-Bu/OMe)
    for (const atom of step.atoms) {
      const maxBonds = MAX_BONDS_BY_ELEMENT[atom.symbol];
      if (maxBonds === undefined) continue;
      const totalBonds = (bondOrderSum.get(atom.id) ?? 0) + (atom.implicitH ?? 0);
      if (totalBonds > maxBonds + 0.01) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: `Valence violation on ${atom.symbol} ("${atom.id}"): total bond order ${totalBonds} > max ${maxBonds}.`,
        });
      }
    }

    // Validate arrows on non-final steps
    if (!step.isFinalProduct) {
      if (!step.validArrows || step.validArrows.length === 0) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: 'Interactive step must define at least 1 valid curved arrow.',
        });
      }
      if (!step.hints || step.hints.length === 0) {
        issues.push({
          reactionId: rxn.id,
          stepId: step.id,
          message: 'Interactive step must provide at least 1 progressive hint.',
        });
      }
      for (const arrow of step.validArrows) {
        if (!allAddressable.has(arrow.fromId)) {
          issues.push({
            reactionId: rxn.id,
            stepId: step.id,
            message: `Arrow source "${arrow.fromId}" not found in step.`,
          });
        }
        if (!allAddressable.has(arrow.toId)) {
          issues.push({
            reactionId: rxn.id,
            stepId: step.id,
            message: `Arrow target "${arrow.toId}" not found in step.`,
          });
        }
        if (arrow.fromId === arrow.toId) {
          issues.push({
            reactionId: rxn.id,
            stepId: step.id,
            message: `Arrow source and target cannot be identical ("${arrow.fromId}").`,
          });
        }
      }
    }
  }

  // Net formal charge conservation across consecutive steps
  const baseCharge = stepCharges[0];
  for (let i = 1; i < stepCharges.length; i++) {
    if (stepCharges[i] !== baseCharge) {
      issues.push({
        reactionId: rxn.id,
        stepId: rxn.steps[i].id,
        message: `Net formal charge mismatch: step 0 has ${baseCharge}, step ${i} has ${stepCharges[i]}.`,
      });
    }
  }

  return issues;
}

export interface StepCheckResult {
  correct: boolean;
  feedback: string;
  matchedCount: number;
  expectedCount: number;
}

function arrowKey(a: Pick<CurvedArrowSpec, 'fromId' | 'toId' | 'electronCount'>): string {
  return `${a.fromId}|${a.toId}|${a.electronCount}`;
}

/**
 * Validate user-drawn curved arrows against a mechanism step's validArrows set,
 * emitting tailored commonMistakes diagnostics or generic mechanistic guidance.
 */
export function checkStepArrows(
  step: MechanismStep,
  drawn: CurvedArrowSpec[]
): StepCheckResult {
  const expected = step.validArrows;
  const expectedSet = new Set(expected.map(arrowKey));
  const drawnKeys = drawn.map(arrowKey);
  const drawnSet = new Set(drawnKeys);

  let matchedCount = 0;
  for (const key of drawnSet) {
    if (expectedSet.has(key)) matchedCount++;
  }

  if (matchedCount === expectedSet.size && drawnSet.size === expectedSet.size) {
    return {
      correct: true,
      feedback: step.explanation,
      matchedCount,
      expectedCount: expectedSet.size,
    };
  }

  // 1. Check curated commonMistakes rules against any wrong arrow
  for (const arrow of drawn) {
    if (expectedSet.has(arrowKey(arrow))) continue;
    for (const rule of step.commonMistakes) {
      const fromMatch = !rule.fromId || rule.fromId === arrow.fromId;
      const toMatch = !rule.toId || rule.toId === arrow.toId;
      const eMatch = !rule.electronCount || rule.electronCount === arrow.electronCount;
      if (fromMatch && toMatch && eMatch) {
        return {
          correct: false,
          feedback: rule.message,
          matchedCount,
          expectedCount: expectedSet.size,
        };
      }
    }
  }

  // 2. Check for wrong arrow type (2e- vs 1e-) on right endpoints
  for (const arrow of drawn) {
    if (expectedSet.has(arrowKey(arrow))) continue;
    const altCount = arrow.electronCount === 2 ? 1 : 2;
    if (expectedSet.has(`${arrow.fromId}|${arrow.toId}|${altCount}`)) {
      return {
        correct: false,
        feedback:
          altCount === 1
            ? 'Right endpoints, wrong arrow type: radical homolysis/addition moves single electrons — switch to 1e⁻ fish-hook (⇀).'
            : 'Right endpoints, wrong arrow type: heterolytic steps move electron pairs — switch to 2e⁻ full-head (→).',
        matchedCount,
        expectedCount: expectedSet.size,
      };
    }
  }

  // 3. Check for reversed arrow direction (electron sink -> source)
  for (const arrow of drawn) {
    if (expectedSet.has(arrowKey(arrow))) continue;
    const reversedMatch = expected.some(
      (exp) => exp.fromId === arrow.toId && exp.toId === arrow.fromId
    );
    if (reversedMatch) {
      return {
        correct: false,
        feedback:
          'Curved arrow direction is reversed: arrows always start at the electron source (lone pair or bond) and point toward the electron-poor sink.',
        matchedCount,
        expectedCount: expectedSet.size,
      };
    }
  }

  // 4. Count mismatch feedback
  if (drawn.length < expected.length) {
    return {
      correct: false,
      feedback: `Incomplete step: you drew ${drawn.length} arrow${drawn.length === 1 ? '' : 's'}, but this concerted step requires additional electron movement to preserve octets.`,
      matchedCount,
      expectedCount: expectedSet.size,
    };
  }
  if (drawn.length > expected.length) {
    return {
      correct: false,
      feedback: `Too many arrows (${drawn.length} drawn): undo extra electron movements so only the active bond-forming/breaking electrons move.`,
      matchedCount,
      expectedCount: expectedSet.size,
    };
  }

  return {
    correct: false,
    feedback:
      'One or more curved arrows do not match the electron flow for this step. Check nucleophilic source, leaving-group bond, or use a Hint.',
    matchedCount,
    expectedCount: expectedSet.size,
  };
}
