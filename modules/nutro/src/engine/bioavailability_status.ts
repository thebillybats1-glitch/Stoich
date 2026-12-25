import type {
  DailyOptimizationResult,
  DemographicProfile,
  MealPlanSplitResult,
  OptimizerSettings,
} from '../types/nutrition';

export type BioStatusTone = 'ok' | 'warn' | 'danger' | 'muted';

export type BioStatusPillId =
  | 'fe_synergy'
  | 'fat_vit_a'
  | 'dairy_split'
  | 'retinol_safety';

export interface BioStatusMetric {
  label: string;
  value: string;
}

export interface BioStatusPill {
  id: BioStatusPillId;
  shortLabel: string;
  statusText: string;
  tone: BioStatusTone;
  headline: string;
  formula: string;
  metrics: BioStatusMetric[];
  note: string;
}

const RETINOL_CAUTION_RATIO = 0.75;
const CHICKEN_LIVER_CAP_G = 25;

export function buildBioavailabilityStatus(
  result: DailyOptimizationResult,
  split: MealPlanSplitResult,
  profile: DemographicProfile,
  settings: OptimizerSettings
): BioStatusPill[] {
  // 1. Fe Synergy (Linearized Vitamin C - non-heme iron absorption)
  const bonusFe = result.ironVitCBonusMg;
  const baseFe = result.totals.absorbed_iron_base_mg;
  const totalFe = result.totals.absorbed_iron_total_mg;
  const targetFe = profile.daily_targets_effective.absorbed_iron_mg;
  const enhancerVitCMg = result.items.reduce(
    (sum, it) => sum + it.effectiveTotals.enhancer_vit_c_mg,
    0
  );
  const enhancerNames = result.items
    .filter((it) => it.food.bioavailability.vit_c_iron_enhancer && it.grams >= 1)
    .slice(0, 3)
    .map((it) => it.food.local_name);

  let feTone: BioStatusTone = 'ok';
  let feStatusText = 'Active';
  let feNote =
    'Raw Vitamin C enhancers are co-placed with the primary non-heme iron meal to reduce Fe³⁺ → Fe²⁺.';

  if (settings.teaCoffeeWithMeals) {
    feTone = 'warn';
    feStatusText = bonusFe > 0.05 ? 'Tannin −45%' : 'Inhibited';
    feNote =
      'Tea/coffee polyphenols apply a 0.55× tannin penalty to non-heme iron. Separate tea by ≥ 1 hr to recover full synergy.';
  } else if (bonusFe <= 0.02) {
    feTone = totalFe >= targetFe ? 'muted' : 'warn';
    feStatusText = totalFe >= targetFe ? 'Baseline' : 'Low Boost';
    feNote =
      totalFe >= targetFe
        ? 'Daily absorbed iron target is met from baseline heme/non-heme sources without extra Vitamin C synergy.'
        : 'Add a raw acid/Vitamin C enhancer (e.g., lime/dehi or raw sambola) to unlock up to +80% non-heme iron boost.';
  }

  const fePill: BioStatusPill = {
    id: 'fe_synergy',
    shortLabel: 'Fe Synergy',
    statusText: feStatusText,
    tone: feTone,
    headline: 'Linearized Vitamin C – Non-Heme Iron Synergy',
    formula: 'bonus_Fe ≤ min(0.80 × base_non_heme_Fe, 0.016 × enhancer_VitC_mg)',
    metrics: [
      { label: 'Vit-C Fe Bonus', value: `+${bonusFe.toFixed(2)} mg` },
      { label: 'Total Absorbed Fe', value: `${totalFe.toFixed(2)} / ${targetFe.toFixed(1)} mg` },
      { label: 'Enhancer Vit C', value: `${Math.round(enhancerVitCMg)} mg` },
      { label: 'Base Absorbed Fe', value: `${baseFe.toFixed(2)} mg` },
      { label: 'Tea Tannin Factor', value: settings.teaCoffeeWithMeals ? '0.55× (ON)' : '1.00× (OFF)' },
      {
        label: 'Primary Enhancers',
        value: enhancerNames.length > 0 ? enhancerNames.join(', ') : 'None',
      },
    ],
    note: feNote,
  };

  // 2. Fat-Gated Vit A (12:1 beta-carotene -> RAE + >=5g micelle fat per carotenoid meal)
  const carotenoidMeals = split.meals.filter((m) => m.hasCarotenoids);
  const allFatOk = split.rulesSummary.allCarotenoidMealsHaveFat;
  const totalRae = result.totals.effective_vit_a_rae_mcg;
  const targetRae = profile.daily_targets_effective.vitamin_a_rae_mcg;
  const betaCaroteneRae = result.totals.beta_carotene_mcg / 12;
  const splittableFat = result.totals.splittable_fat_g;

  let vitATone: BioStatusTone = 'ok';
  let vitAStatus = 'OK';
  let vitANote =
    'Every carotenoid-rich meal receives ≥ 5 g dietary fat (pol / pol kiri / oil) for lipid micelle formation.';
  if (carotenoidMeals.length === 0) {
    vitATone = 'muted';
    vitAStatus = 'Preformed';
    vitANote =
      'Vitamin A target is supplied primarily by preformed retinol; no beta-carotene fat-gating slots required.';
  } else if (!allFatOk) {
    vitATone = 'warn';
    vitAStatus = 'Low Fat';
    vitANote =
      'One or more carotenoid meals fell below the 5 g lipid floor; increase splittable cooking fat or shift oil to that slot.';
  }

  const vitAPill: BioStatusPill = {
    id: 'fat_vit_a',
    shortLabel: 'Fat-Gated Vit A',
    statusText: vitAStatus,
    tone: vitATone,
    headline: '12:1 β-Carotene Conversion & Lipid Micelle Gating',
    formula: 'RAE = retinol_mcg + (β-carotene_mcg / 12); fat_per_carotenoid_meal ≥ 5 g',
    metrics: [
      { label: 'Effective Vit A', value: `${Math.round(totalRae)} / ${Math.round(targetRae)} µg RAE` },
      { label: 'From β-Carotene (12:1)', value: `${Math.round(betaCaroteneRae)} µg RAE` },
      { label: 'Splittable Cooking Fat', value: `${splittableFat.toFixed(1)} g` },
      {
        label: 'Carotenoid Meal Fat',
        value:
          carotenoidMeals.length > 0
            ? carotenoidMeals
                .map((m) => `${m.title.split(' ')[0]} ${m.totals.fat_g.toFixed(1)}g`)
                .join(' · ')
            : 'No carotenoid slots',
      },
    ],
    note: vitANote,
  };

  // 3. Dairy Split (4th Slot calcium separation + cross-food Ca > 300mg display audit)
  const dairyItems = result.items.filter(
    (it) => it.food.is_dairy || it.food.meal_separation_tags.includes('dairy_calcium')
  );
  const hasDairy = dairyItems.length > 0;
  const dairySeparated = split.rulesSummary.dairySeparated;
  const anyCaWarning = split.rulesSummary.anyCrossFoodCaWarning;
  const primaryFeMeal = split.meals.find(
    (m) => m.id === split.rulesSummary.primaryIronMeal
  );
  const dairySlots = split.meals
    .filter((m) =>
      m.portions.some(
        (p) => p.food.is_dairy || p.food.meal_separation_tags.includes('dairy_calcium')
      )
    )
    .map((m) => m.title);

  let dairyTone: BioStatusTone = 'muted';
  let dairyStatus = 'Dairy-Free';
  let dairyNote =
    'No dairy calcium foods in this basket; calcium comes from intrinsic whole foods (sprats, greens, pulses).';

  if (anyCaWarning) {
    dairyTone = 'warn';
    dairyStatus = 'Ca Audit';
    dairyNote =
      'A main iron meal exceeds 300 mg cross-food calcium (0.75× display competition audit applied).';
  } else if (hasDairy && dairySeparated) {
    dairyTone = 'ok';
    dairyStatus = '4th Slot';
    dairyNote =
      'Dairy calcium is isolated in Snack / Tea-Time (or low-iron Breakfast), away from the primary non-heme iron plate.';
  } else if (hasDairy) {
    dairyTone = 'warn';
    dairyStatus = 'Mixed Slot';
    dairyNote =
      'Dairy shares a slot with iron-bearing foods; consider shifting milk/curd to the mid-afternoon slot.';
  }

  const dairyPill: BioStatusPill = {
    id: 'dairy_split',
    shortLabel: 'Dairy Split',
    statusText: dairyStatus,
    tone: dairyTone,
    headline: 'Calcium–Iron Competitive Inhibition Separation',
    formula: 'dairy_calcium → Snack/Tea-Time; audit if cross_food_Ca > 300 mg in main meal',
    metrics: [
      { label: 'Dairy Placement', value: dairySlots.length > 0 ? dairySlots.join(', ') : 'None in basket' },
      { label: 'Primary Iron Slot', value: primaryFeMeal ? primaryFeMeal.title : 'Lunch' },
      {
        label: 'Primary Slot Cross-Ca',
        value: primaryFeMeal ? `${Math.round(primaryFeMeal.totals.cross_food_calcium_mg)} mg` : '0 mg',
      },
      { label: '300 mg Ca Audit', value: anyCaWarning ? 'Triggered (0.75×)' : 'Clean' },
    ],
    note: dairyNote,
  };

  // 4. Retinol Safety (25 g/day chicken liver cap against 3,000 µg UL)
  const retinolMcg = result.totals.retinol_mcg;
  const maxRetinolMcg = profile.daily_targets_effective.max_retinol_mcg || 3000;
  const retinolPct = maxRetinolMcg > 0 ? (retinolMcg / maxRetinolMcg) * 100 : 0;
  const liverItem = result.items.find((it) => it.food.id === 'chicken_liver');
  const liverGrams = liverItem ? liverItem.grams : 0;

  let retinolTone: BioStatusTone = 'ok';
  let retinolStatus = 'Safe';
  let retinolNote =
    'Preformed retinol stays well below the 3,000 µg/day upper limit; plant β-carotene does not cause hypervitaminosis A.';

  if (retinolMcg > maxRetinolMcg + 1) {
    retinolTone = 'danger';
    retinolStatus = 'Over UL';
    retinolNote =
      'Preformed retinol exceeds the 3,000 µg safety ceiling. Exclude organ meats or review custom food caps.';
  } else if (retinolMcg >= maxRetinolMcg * RETINOL_CAUTION_RATIO) {
    retinolTone = 'warn';
    retinolStatus = 'Near Cap';
    retinolNote =
      'Preformed retinol is above 75% of the 3,000 µg daily UL (chicken liver is capped at 25 g/day in the MILP).';
  }

  const retinolPill: BioStatusPill = {
    id: 'retinol_safety',
    shortLabel: 'Retinol',
    statusText: retinolStatus,
    tone: retinolTone,
    headline: 'Preformed Retinol Toxicity Ceiling & Organ Cap',
    formula: `Σ retinol_mcg ≤ ${Math.round(maxRetinolMcg)} µg/day; chicken_liver ≤ ${CHICKEN_LIVER_CAP_G} g/day`,
    metrics: [
      { label: 'Preformed Retinol', value: `${Math.round(retinolMcg)} / ${Math.round(maxRetinolMcg)} µg` },
      { label: 'UL Utilization', value: `${retinolPct.toFixed(1)}%` },
      { label: 'Chicken Liver', value: `${liverGrams.toFixed(1)} / ${CHICKEN_LIVER_CAP_G} g cap` },
      { label: 'β-Carotene (Non-Toxic)', value: `${Math.round(result.totals.beta_carotene_mcg)} µg` },
    ],
    note: retinolNote,
  };

  return [fePill, vitAPill, dairyPill, retinolPill];
}
