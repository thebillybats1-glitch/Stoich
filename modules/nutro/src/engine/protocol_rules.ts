import type {
  DailyOptimizationResult,
  MealPlanSplitResult,
  OptimizerSettings,
} from '../types/nutrition';
import type { ProtocolHabitRule } from '../storage/hostBridge';

export interface DerivedProtocolRule {
  rule: ProtocolHabitRule;
  rationale: string;
  recommended: boolean;
}

/**
 * Derive actionable daily adherence habits from the active NUTRO LK solve.
 * Uses stable deterministic IDs (`nutro_rule_*`) so saving repeatedly into
 * Stoich's Protocol -> Habits updates existing habits instead of duplicating them.
 */
export function deriveProtocolRulesFromSolve(
  settings: OptimizerSettings,
  result: DailyOptimizationResult,
  split: MealPlanSplitResult
): DerivedProtocolRule[] {
  const rules: DerivedProtocolRule[] = [];

  // 1. Tea / Coffee tannin separation (active whenever LP assumed zero tannin inhibition)
  if (!settings.teaCoffeeWithMeals) {
    rules.push({
      rule: {
        id: 'nutro_rule_tea',
        name: 'No tea/coffee within 1 hr of iron meal',
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale:
        'Prevents the 0.55× polyphenol tannin penalty on non-heme iron absorption assumed by your solve.',
      recommended: true,
    });
  }

  // 2. Vitamin C + Iron co-placement (lime / raw enhancers on primary iron meal)
  if (result.ironVitCBonusMg > 0.02 && split.rulesSummary.vitCPlacedWithPrimaryIron) {
    const primaryMeal = split.meals.find(
      (m) => m.id === split.rulesSummary.primaryIronMeal
    );
    const mealName = primaryMeal ? primaryMeal.title : 'Lunch';
    rules.push({
      rule: {
        id: 'nutro_rule_lime',
        name: `Pair raw lime/Vit-C with ${mealName} iron`,
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale: `Unlocks +${result.ironVitCBonusMg.toFixed(2)} mg bonus absorbed non-heme iron via Fe³⁺ → Fe²⁺ reduction.`,
      recommended: true,
    });
  }

  // 3. Overnight soaking for phytate reduction
  const hasSoakablePulse = result.items.some(
    (it) => it.food.bioavailability.soakable && it.grams >= 5
  );
  if (settings.soakedPulses && hasSoakablePulse) {
    rules.push({
      rule: {
        id: 'nutro_rule_soak',
        name: 'Soak pulses overnight (phytate reduction)',
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale:
        'Activates endogenous phytase to match the soaked iron & zinc absorption multipliers in your basket.',
      recommended: true,
    });
  }

  // 4. Dairy 4th-slot separation
  const hasDairy = result.items.some(
    (it) => it.food.is_dairy || it.food.meal_separation_tags.includes('dairy_calcium')
  );
  if (hasDairy && split.rulesSummary.dairySeparated) {
    rules.push({
      rule: {
        id: 'nutro_rule_dairy_split',
        name: 'Keep dairy in Snack slot (away from iron)',
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale:
        'Prevents >300 mg dairy calcium from competitively inhibiting divalent metal transporter (DMT1) iron uptake.',
      recommended: true,
    });
  }

  // 5. Strict Veg / B12 supplement adherence
  if (result.usedB12Supplement || settings.dietMode === 'strict_veg') {
    rules.push({
      rule: {
        id: 'nutro_rule_b12',
        name: 'Take Vitamin B12 supplement tablet',
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale:
        'Required to hit the 2.4 µg/day bioavailable B12 target when animal/dairy foods are excluded.',
      recommended: true,
    });
  }

  // 6. Raw sambola prep preservation
  const hasRawGreen = result.items.some(
    (it) => it.food.cooking_retention.raw_capable_green && it.grams >= 10
  );
  if (settings.greensPrep === 'raw_sambola' && hasRawGreen) {
    rules.push({
      rule: {
        id: 'nutro_rule_greens_raw',
        name: 'Prep leafy greens as raw sambola',
        emoji: '',
        color: '#34C38F',
        type: 'yes_no',
      },
      rationale:
        'Preserves heat-labile Vitamin C (~100% retention vs ~50% in cooked mallung) for daily ascorbic acid & Fe synergy.',
      recommended: true,
    });
  }

  return rules;
}
