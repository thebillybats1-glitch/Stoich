import type {
  BasketItem,
  DailyOptimizationResult,
  MealBiochemBadge,
  MealPlanSplitResult,
  MealPortion,
  MealSlotId,
  SplitMeal,
} from '../types/nutrition';
import {
  CROSS_FOOD_CALCIUM_DISPLAY_PENALTY,
  CROSS_FOOD_CALCIUM_WARNING_MG,
} from './bioavailability';

interface InternalAllocation {
  item: BasketItem;
  grams: number;
  reasonTag?: string;
}

const MEAL_META: Record<MealSlotId, { title: string; subtitle: string }> = {
  breakfast: {
    title: 'Breakfast',
    subtitle: 'Morning · Sustained Energy & Pulses',
  },
  lunch: {
    title: 'Lunch',
    subtitle: 'Midday · Primary Iron & Greens Plate',
  },
  dinner: {
    title: 'Dinner',
    subtitle: 'Evening · Balanced Curry & Carotenoids',
  },
  snack: {
    title: 'Snack / Tea-Time',
    subtitle: 'Mid-Afternoon · Dairy Calcium & Fruit Slot',
  },
};

const CAROTENOID_FAT_MIN_G = 5.0;
const CAROTENOID_FAT_TARGET_G = 8.0;
const MAX_DISTINCT_PULSES_PER_SLOT = 2;
const MIN_SPLIT_STAPLE_G = 20.0;

function countDistinctPulses(allocs: InternalAllocation[]): number {
  return allocs.filter((a) => a.item.food.category === 'pulse_legume').length;
}

function pickPulseSlot(
  slots: Record<MealSlotId, InternalAllocation[]>,
  preferred: MealSlotId[],
  foodId: string
): MealSlotId {
  for (const mealId of preferred) {
    const alreadyPresent = slots[mealId].some((a) => a.item.food.id === foodId);
    if (alreadyPresent || countDistinctPulses(slots[mealId]) < MAX_DISTINCT_PULSES_PER_SLOT) {
      return mealId;
    }
  }
  // Fallback: slot with fewest pulses among main meals
  const fallbackOrder: MealSlotId[] = ['lunch', 'breakfast', 'dinner'];
  fallbackOrder.sort((a, b) => countDistinctPulses(slots[a]) - countDistinctPulses(slots[b]));
  return fallbackOrder[0];
}

function formatDisplayAmount(item: BasketItem, grams: number): string {
  const f = item.food;
  if (f.is_supplement) {
    const tabs = Math.max(1, Math.round(grams));
    return `${tabs} ${tabs === 1 ? 'tablet' : 'tablets'}`;
  }
  if (f.id === 'egg_chicken') {
    const count = Math.round((grams / 50) * 10) / 10;
    return `${count} ${count === 1 ? 'egg' : 'eggs'} (${Math.round(grams)}g)`;
  }
  if (f.id === 'lime_dehi') {
    const halves = Math.round(grams / 9);
    const whole = halves / 2;
    const label =
      whole === 0.5
        ? '½ lime'
        : Number.isInteger(whole)
          ? `${whole} ${whole === 1 ? 'lime' : 'limes'}`
          : `${whole} limes`;
    return `${label} (${Math.round(grams)}g juice)`;
  }
  if (f.id === 'yogurt_set_highland') {
    const cups = Math.round((grams / 80) * 10) / 10;
    return `${cups} ${cups === 1 ? 'cup' : 'cups'} (${Math.round(grams)}g)`;
  }
  if (f.id === 'pol_kiri_fresh' || f.id === 'fresh_milk_kotmale') {
    return `${Math.round(grams)} ml`;
  }
  if (f.category === 'grain_staple' && !f.id.includes('bread')) {
    return `${Math.round(grams)}g dry`;
  }
  if (f.category === 'pulse_legume' && f.id !== 'jak_seeds_kos_eta') {
    return `${Math.round(grams)}g dry`;
  }
  return `${Math.round(grams)}g`;
}

function addAllocation(
  slots: Record<MealSlotId, InternalAllocation[]>,
  mealId: MealSlotId,
  item: BasketItem,
  grams: number,
  reasonTag?: string
) {
  if (grams < 0.2) return;
  const existing = slots[mealId].find((a) => a.item.food.id === item.food.id);
  if (existing) {
    existing.grams += grams;
    if (reasonTag && !existing.reasonTag) {
      existing.reasonTag = reasonTag;
    }
  } else {
    slots[mealId].push({ item, grams, reasonTag });
  }
}

function mealNonHemeIron(allocs: InternalAllocation[]): number {
  return allocs.reduce(
    (sum, a) =>
      sum + (a.grams / 100) * a.item.per100g.absorbed_non_heme_iron_mg,
    0
  );
}

function mealFat(allocs: InternalAllocation[]): number {
  return allocs.reduce((sum, a) => sum + (a.grams / 100) * a.item.per100g.fat_g, 0);
}

function mealHasCarotenoids(allocs: InternalAllocation[]): boolean {
  return allocs.some(
    (a) =>
      a.item.food.meal_separation_tags.includes('vit_a_carotenoid') ||
      (a.grams / 100) * a.item.per100g.beta_carotene_mcg >= 400
  );
}

function mealKcal(allocs: InternalAllocation[]): number {
  return allocs.reduce((sum, a) => sum + (a.grams / 100) * a.item.per100g.kcal, 0);
}

/**
 * Deterministically split the winning daily basket into 4 Sri Lankan meal slots
 * enforcing:
 *  Rule 1: Vitamin C + Iron Co-Placement
 *  Rule 2: Dairy Calcium (dairy_calcium only) separated into Snack / Tea-Time
 *  Rule 3: Fat + Carotenoid Pairing (>= 5–10g dietary fat per carotenoid meal)
 *  Post-Split Audit: Display-only warning if cross-food meal calcium > 300mg alongside non-heme iron.
 */
export function splitDailyBasketIntoMeals(
  result: DailyOptimizationResult
): MealPlanSplitResult {
  const slots: Record<MealSlotId, InternalAllocation[]> = {
    breakfast: [],
    lunch: [],
    dinner: [],
    snack: [],
  };

  const dairyItems: BasketItem[] = [];
  const supplementItems: BasketItem[] = [];
  const splittableFatItems: BasketItem[] = [];
  const vitCEnhancerCondiments: BasketItem[] = [];
  const vitCEnhancerFruits: BasketItem[] = [];
  const grainItems: BasketItem[] = [];
  const pulseItems: BasketItem[] = [];
  const proteinMainItems: BasketItem[] = [];
  const eggItems: BasketItem[] = [];
  const leafyGreenItems: BasketItem[] = [];
  const vegetableItems: BasketItem[] = [];
  const otherItems: BasketItem[] = [];

  for (const item of result.items) {
    const f = item.food;
    if (f.is_supplement) {
      supplementItems.push(item);
    } else if (f.is_dairy || f.meal_separation_tags.includes('dairy_calcium')) {
      dairyItems.push(item);
    } else if (f.is_splittable_fat) {
      splittableFatItems.push(item);
    } else if (
      f.category === 'condiment_acid' &&
      f.bioavailability.vit_c_iron_enhancer
    ) {
      vitCEnhancerCondiments.push(item);
    } else if (f.category === 'fruit' && f.bioavailability.vit_c_iron_enhancer) {
      vitCEnhancerFruits.push(item);
    } else if (f.category === 'grain_staple') {
      grainItems.push(item);
    } else if (f.category === 'egg') {
      eggItems.push(item);
    } else if (f.category === 'pulse_legume') {
      pulseItems.push(item);
    } else if (
      f.category === 'fish_seafood' ||
      f.category === 'meat_poultry' ||
      f.category === 'packaged_protein'
    ) {
      proteinMainItems.push(item);
    } else if (f.category === 'leafy_green') {
      leafyGreenItems.push(item);
    } else if (f.category === 'vegetable') {
      vegetableItems.push(item);
    } else {
      otherItems.push(item);
    }
  }

  // 1. Supplement -> Breakfast
  for (const sup of supplementItems) {
    addAllocation(slots, 'breakfast', sup, sup.grams, 'Daily B12');
  }

  // 2. RULE 2: Dairy Calcium Separation -> Snack / Tea-Time (overflow to Breakfast if very large, NEVER Lunch/Dinner)
  for (const dairy of dairyItems) {
    const minDairySplitG = dairy.food.id === 'milk_powder_highland' ? 15 : 50;
    if (mealKcal(slots.snack) < 280) {
      addAllocation(slots, 'snack', dairy, dairy.grams, 'Dairy Ca Separated');
    } else if (dairy.grams * 0.4 >= minDairySplitG) {
      const toSnack = dairy.grams * 0.6;
      addAllocation(slots, 'snack', dairy, toSnack, 'Dairy Ca Separated');
      addAllocation(
        slots,
        'breakfast',
        dairy,
        dairy.grams - toSnack,
        'Dairy Ca Separated'
      );
    } else {
      addAllocation(slots, 'breakfast', dairy, dairy.grams, 'Dairy Ca Separated');
    }
  }

  // 3. Eggs -> Breakfast first (whole eggs stay whole)
  for (const egg of eggItems) {
    const totalEggs = Math.max(1, Math.round(egg.grams / 50));
    if (totalEggs <= 2) {
      addAllocation(slots, 'breakfast', egg, totalEggs * 50);
    } else {
      addAllocation(slots, 'breakfast', egg, 100);
      addAllocation(slots, 'dinner', egg, (totalEggs - 2) * 50);
    }
  }

  // 4. Grains -> Spread naturally across Breakfast, Lunch, Dinner
  const breakfastGrains = grainItems.filter(
    (g) =>
      g.food.id === 'oats_rolled' ||
      g.food.id === 'bread_wholemeal' ||
      g.food.id === 'kurakkan_flour' ||
      g.food.id === 'string_hopper_flour_red' ||
      g.food.id === 'atta_wheat_flour' ||
      g.food.id === 'wheat_flour_white'
  );
  const riceGrains = grainItems.filter((g) => !breakfastGrains.includes(g));

  for (const bg of breakfastGrains) {
    if (riceGrains.length > 0) {
      // Dedicated breakfast/dinner flour or bread (only split when each share >= 20g)
      if (bg.grams >= 100) {
        addAllocation(slots, 'breakfast', bg, bg.grams * 0.6);
        addAllocation(slots, 'dinner', bg, bg.grams * 0.4);
      } else {
        addAllocation(slots, 'breakfast', bg, bg.grams);
      }
    } else if (bg.grams >= MIN_SPLIT_STAPLE_G / 0.3) {
      addAllocation(slots, 'breakfast', bg, bg.grams * 0.3);
      addAllocation(slots, 'lunch', bg, bg.grams * 0.4);
      addAllocation(slots, 'dinner', bg, bg.grams * 0.3);
    } else if (bg.grams >= MIN_SPLIT_STAPLE_G * 2) {
      addAllocation(slots, 'lunch', bg, bg.grams * 0.55);
      addAllocation(slots, 'dinner', bg, bg.grams * 0.45);
    } else {
      const targetSlot: MealSlotId =
        mealKcal(slots.breakfast) < 180 ? 'breakfast' : 'lunch';
      addAllocation(slots, targetSlot, bg, bg.grams);
    }
  }

  const hasBreakfastCarb = mealKcal(slots.breakfast) >= 180;
  for (const rice of riceGrains) {
    if (!hasBreakfastCarb && rice.grams >= MIN_SPLIT_STAPLE_G / 0.25) {
      addAllocation(slots, 'breakfast', rice, rice.grams * 0.25);
      addAllocation(slots, 'lunch', rice, rice.grams * 0.45);
      addAllocation(slots, 'dinner', rice, rice.grams * 0.3);
    } else if (rice.grams >= MIN_SPLIT_STAPLE_G * 2.25) {
      addAllocation(slots, 'lunch', rice, rice.grams * 0.55);
      addAllocation(slots, 'dinner', rice, rice.grams * 0.45);
    } else {
      addAllocation(slots, 'lunch', rice, rice.grams);
    }
  }

  // 5. Pulses -> Classic SL meal placement (strictly <= 2 distinct pulses per meal slot & >= 20g per split)
  for (const pulse of pulseItems) {
    if (
      pulse.food.id === 'kadala_chickpea' ||
      pulse.food.id === 'mung_beans' ||
      pulse.food.id === 'cowpea_red'
    ) {
      const primary = pickPulseSlot(slots, ['breakfast', 'dinner', 'lunch'], pulse.food.id);
      const secondary = pickPulseSlot(
        slots,
        (['lunch', 'dinner', 'breakfast'] as MealSlotId[]).filter((m) => m !== primary),
        pulse.food.id
      );
      const canSplit =
        pulse.grams >= 55 &&
        countDistinctPulses(slots[primary]) < MAX_DISTINCT_PULSES_PER_SLOT &&
        countDistinctPulses(slots[secondary]) < MAX_DISTINCT_PULSES_PER_SLOT;
      if (canSplit) {
        addAllocation(slots, primary, pulse, pulse.grams * 0.6);
        addAllocation(slots, secondary, pulse, pulse.grams * 0.4);
      } else {
        addAllocation(slots, primary, pulse, pulse.grams);
      }
    } else if (pulse.food.id === 'dhal_red_lentil') {
      const primary = pickPulseSlot(slots, ['lunch', 'dinner', 'breakfast'], pulse.food.id);
      const secondary = pickPulseSlot(
        slots,
        (['dinner', 'lunch', 'breakfast'] as MealSlotId[]).filter((m) => m !== primary),
        pulse.food.id
      );
      const canSplit =
        pulse.grams >= 50 &&
        countDistinctPulses(slots[primary]) < MAX_DISTINCT_PULSES_PER_SLOT &&
        countDistinctPulses(slots[secondary]) < MAX_DISTINCT_PULSES_PER_SLOT;
      if (canSplit) {
        addAllocation(slots, primary, pulse, pulse.grams * 0.55);
        addAllocation(slots, secondary, pulse, pulse.grams * 0.45);
      } else {
        addAllocation(slots, primary, pulse, pulse.grams);
      }
    } else {
      const target = pickPulseSlot(slots, ['lunch', 'dinner', 'breakfast'], pulse.food.id);
      addAllocation(slots, target, pulse, pulse.grams);
    }
  }

  // 6. Protein Mains (Fish, Chicken, Liver, CBL Soy, Tofu) -> Lunch & Dinner
  // Put highest non-heme/total iron protein in Lunch so Lunch becomes the clear iron anchor
  const sortedProteins = [...proteinMainItems].sort(
    (a, b) =>
      b.effectiveTotals.absorbed_iron_base_mg -
      a.effectiveTotals.absorbed_iron_base_mg
  );
  sortedProteins.forEach((prot, i) => {
    if (i === 0) {
      if (sortedProteins.length === 1 && prot.grams >= 75) {
        addAllocation(slots, 'lunch', prot, prot.grams * 0.6);
        addAllocation(slots, 'dinner', prot, prot.grams * 0.4);
      } else {
        addAllocation(slots, 'lunch', prot, prot.grams);
      }
    } else if (i % 2 === 1) {
      addAllocation(slots, 'dinner', prot, prot.grams);
    } else {
      addAllocation(slots, 'lunch', prot, prot.grams);
    }
  });

  // 7. Leafy Greens -> Raw sambola greens (Gotukola/Mukunuwenna) to Lunch, secondary to Dinner
  const sortedGreens = [...leafyGreenItems].sort((a, b) => {
    const aRaw = a.food.cooking_retention.raw_capable_green ? 1 : 0;
    const bRaw = b.food.cooking_retention.raw_capable_green ? 1 : 0;
    if (aRaw !== bRaw) return bRaw - aRaw;
    return b.rawTotals.iron_mg - a.rawTotals.iron_mg;
  });
  sortedGreens.forEach((green, idx) => {
    if (idx === 0) {
      addAllocation(slots, 'lunch', green, green.grams);
    } else if (idx % 2 === 1) {
      addAllocation(slots, 'dinner', green, green.grams);
    } else {
      addAllocation(slots, 'lunch', green, green.grams);
    }
  });

  // 8. Vegetables -> Alternate between Dinner & Lunch (breakfast for sweet potato/manioc if breakfast is light)
  vegetableItems.forEach((veg, idx) => {
    if (
      (veg.food.id === 'sweet_potato_orange' || veg.food.id === 'manioc_cassava') &&
      mealKcal(slots.breakfast) < 350
    ) {
      addAllocation(slots, 'breakfast', veg, veg.grams);
    } else if (idx % 2 === 0) {
      addAllocation(slots, 'dinner', veg, veg.grams);
    } else {
      addAllocation(slots, 'lunch', veg, veg.grams);
    }
  });

  // 9. Other items (nuts, seeds, non-enhancer fruits, onions, garlic, jaggery)
  for (const other of otherItems) {
    const f = other.food;
    if (f.category === 'fruit') {
      addAllocation(slots, 'snack', other, other.grams);
    } else if (f.category === 'nut_seed') {
      // Iron-rich seeds like sesame go with Lunch (away from dairy snack)
      if (f.meal_separation_tags.includes('iron_rich')) {
        addAllocation(slots, 'lunch', other, other.grams);
      } else {
        addAllocation(slots, 'breakfast', other, other.grams);
      }
    } else if (f.id === 'thala_guli_jaggery_sesame') {
      addAllocation(slots, 'snack', other, other.grams);
    } else {
      addAllocation(slots, 'lunch', other, other.grams);
    }
  }

  // 10. RULE 1: Vitamin C + Iron Co-Placement
  // Determine which main meal (Lunch vs Dinner) has highest non-heme iron
  const lunchNonHeme = mealNonHemeIron(slots.lunch);
  const dinnerNonHeme = mealNonHemeIron(slots.dinner);
  const primaryIronMeal: MealSlotId =
    lunchNonHeme >= dinnerNonHeme ? 'lunch' : 'dinner';
  const secondaryMainMeal: MealSlotId =
    primaryIronMeal === 'lunch' ? 'dinner' : 'lunch';

  for (const cond of vitCEnhancerCondiments) {
    addAllocation(slots, primaryIronMeal, cond, cond.grams, 'Vit C + Iron Synergy');
  }

  // Co-place Vitamin C fruit with primary iron meal (keep carotenoid fruits out of fat-free snack)
  vitCEnhancerFruits.forEach((fruit, idx) => {
    const isCarotenoidFruit =
      fruit.food.meal_separation_tags.includes('vit_a_carotenoid');
    if (idx === 0) {
      if (fruit.grams > 100 && !isCarotenoidFruit) {
        addAllocation(
          slots,
          primaryIronMeal,
          fruit,
          fruit.grams * 0.65,
          'Vit C + Iron Synergy'
        );
        addAllocation(slots, 'snack', fruit, fruit.grams * 0.35);
      } else {
        addAllocation(
          slots,
          primaryIronMeal,
          fruit,
          fruit.grams,
          'Vit C + Iron Synergy'
        );
      }
    } else {
      addAllocation(
        slots,
        isCarotenoidFruit ? 'breakfast' : secondaryMainMeal,
        fruit,
        fruit.grams,
        'Vit C Pairing'
      );
    }
  });

  // 11. RULE 3: Fat + Carotenoid Pairing (ensure every carotenoid meal gets >= 5–10g fat)
  const fatRemaining = splittableFatItems.map((item) => ({
    item,
    gramsLeft: item.grams,
  }));

  const takeFatGramsForMeal = (
    mealId: MealSlotId,
    neededFatG: number,
    preferGratedPol: boolean,
    reasonTag?: string
  ) => {
    if (neededFatG <= 0.1) return;
    // Order fat pool so grated pol is preferred for breakfast/sambola and pol kiri/oil for curries
    const ordered = [...fatRemaining].sort((a, b) => {
      const aPol = a.item.food.id === 'pol_grated_fresh' ? 1 : 0;
      const bPol = b.item.food.id === 'pol_grated_fresh' ? 1 : 0;
      return preferGratedPol ? bPol - aPol : aPol - bPol;
    });

    let remainingFatNeed = neededFatG;
    for (const pool of ordered) {
      if (pool.gramsLeft <= 0.2 || remainingFatNeed <= 0.1) continue;
      const fatPerG = pool.item.per100g.fat_g / 100;
      if (fatPerG <= 0) continue;
      const maxFatAvail = pool.gramsLeft * fatPerG;
      const takeFat = Math.min(remainingFatNeed, maxFatAvail);
      const takeG = takeFat / fatPerG;
      addAllocation(slots, mealId, pool.item, takeG, reasonTag);
      pool.gramsLeft -= takeG;
      remainingFatNeed -= takeFat;
    }
  };

  // First priority: guarantee >= 7.5–8g fat (min 5g) in EVERY meal containing carotenoids
  const mealOrderForFat: MealSlotId[] = ['lunch', 'dinner', 'breakfast', 'snack'];
  for (const mealId of mealOrderForFat) {
    if (mealHasCarotenoids(slots[mealId])) {
      const currentFat = mealFat(slots[mealId]);
      if (currentFat < CAROTENOID_FAT_TARGET_G) {
        const needed = CAROTENOID_FAT_TARGET_G - currentFat;
        takeFatGramsForMeal(
          mealId,
          needed,
          mealId === 'breakfast' || mealId === 'lunch',
          'Carotenoid Micelle Fat'
        );
      }
    }
  }

  // Second priority: distribute remaining splittable fats realistically without tiny slivers
  for (const pool of fatRemaining) {
    if (pool.gramsLeft <= 0.2) continue;
    const isGratedPol = pool.item.food.id === 'pol_grated_fresh';
    const rem = pool.gramsLeft;
    if (isGratedPol) {
      if (rem >= 30) {
        addAllocation(slots, 'breakfast', pool.item, rem * 0.4);
        addAllocation(slots, 'lunch', pool.item, rem * 0.35);
        addAllocation(slots, 'dinner', pool.item, rem * 0.25);
      } else if (rem >= 18) {
        addAllocation(slots, 'breakfast', pool.item, rem * 0.5);
        addAllocation(slots, 'lunch', pool.item, rem * 0.5);
      } else {
        const target: MealSlotId =
          slots.lunch.some((a) => a.item.food.id === pool.item.food.id)
            ? 'lunch'
            : slots.breakfast.some((a) => a.item.food.id === pool.item.food.id)
              ? 'breakfast'
              : 'dinner';
        addAllocation(slots, target, pool.item, rem);
      }
    } else if (rem >= 10) {
      // Pol kiri / oil split between lunch & dinner curries
      addAllocation(slots, 'lunch', pool.item, rem * 0.55);
      addAllocation(slots, 'dinner', pool.item, rem * 0.45);
    } else {
      const target: MealSlotId =
        slots.dinner.some((a) => a.item.food.id === pool.item.food.id)
          ? 'dinner'
          : 'lunch';
      addAllocation(slots, target, pool.item, rem);
    }
    pool.gramsLeft = 0;
  }

  // 12. Build final SplitMeal summaries + Post-Split Display-Only Biochemistry Audit
  const totalEnhancerVitCAllMeals = (['breakfast', 'lunch', 'dinner', 'snack'] as MealSlotId[]).reduce(
    (sum, mId) =>
      sum +
      slots[mId].reduce(
        (s, a) => s + (a.grams / 100) * a.item.per100g.enhancer_vit_c_mg,
        0
      ),
    0
  );

  let anyCrossFoodCaWarning = false;
  let allCarotenoidMealsHaveFat = true;
  let vitCPlacedWithPrimaryIron = false;
  const dairySeparated =
    !slots.lunch.some((a) => a.item.food.is_dairy) &&
    !slots.dinner.some((a) => a.item.food.is_dairy);

  const meals: SplitMeal[] = (['breakfast', 'lunch', 'dinner', 'snack'] as MealSlotId[]).map(
    (mealId) => {
      const allocs = slots[mealId];

      let kcal = 0;
      let digestibleProteinG = 0;
      let fatG = 0;
      let carbsG = 0;
      let fiberG = 0;
      let rawIronMg = 0;
      let absorbedHemeMg = 0;
      let absorbedNonHemeMg = 0;
      let rawCalciumMg = 0;
      let vitACarotenoidRaeMcg = 0;
      let effectiveVitCMg = 0;
      let mealEnhancerVitCMg = 0;
      let costLkr = 0;

      // Track highest single dual-Ca+Fe food's intrinsic calcium so cross-food Ca excludes self-calcium
      let maxIntrinsicCaFromIronFood = 0;

      const portions: MealPortion[] = allocs.map((a) => {
        const factor = a.grams / 100;
        const p = a.item.per100g;
        const itemCost = factor * a.item.resolvedPrice.lkr_per_100g_edible;
        const itemCa = p.raw_calcium_mg * factor;
        const itemNonHemeRawFe =
          p.raw_iron_mg * (1 - a.item.food.bioavailability.heme_iron_fraction) * factor;

        if (itemNonHemeRawFe >= 1.0 && itemCa > maxIntrinsicCaFromIronFood) {
          maxIntrinsicCaFromIronFood = itemCa;
        }

        kcal += p.kcal * factor;
        digestibleProteinG += p.digestible_protein_g * factor;
        fatG += p.fat_g * factor;
        carbsG += p.carbs_g * factor;
        fiberG += p.fiber_g * factor;
        rawIronMg += p.raw_iron_mg * factor;
        absorbedHemeMg += p.absorbed_heme_iron_mg * factor;
        absorbedNonHemeMg += p.absorbed_non_heme_iron_mg * factor;
        rawCalciumMg += itemCa;
        vitACarotenoidRaeMcg += (p.beta_carotene_mcg / 12) * factor;
        effectiveVitCMg += p.effective_vit_c_mg * factor;
        mealEnhancerVitCMg += p.enhancer_vit_c_mg * factor;
        costLkr += itemCost;

        return {
          food: a.item.food,
          grams: Number(a.grams.toFixed(1)),
          costLkr: Number(itemCost.toFixed(2)),
          displayAmount: formatDisplayAmount(a.item, a.grams),
          reasonTag: a.reasonTag,
        };
      });

      // Allocate daily Vit-C iron bonus share proportional to enhancer Vit C present in this meal
      const bonusShare =
        totalEnhancerVitCAllMeals > 0
          ? result.ironVitCBonusMg * (mealEnhancerVitCMg / totalEnhancerVitCAllMeals)
          : mealId === primaryIronMeal
            ? result.ironVitCBonusMg
            : 0;

      const absorbedIronMg = absorbedHemeMg + absorbedNonHemeMg + bonusShare;

      // Cross-food calcium: total meal calcium excluding the largest single dual Ca+Fe food's intrinsic calcium
      const crossFoodCalciumMg = Math.max(
        0,
        rawCalciumMg - maxIntrinsicCaFromIronFood
      );

      const isMainMeal = mealId === 'lunch' || mealId === 'dinner';
      const hasSignificantNonHemeIron = rawIronMg >= 1.5 && absorbedNonHemeMg > 0.1;
      const caFeDisplayPenaltyApplied =
        isMainMeal &&
        hasSignificantNonHemeIron &&
        crossFoodCalciumMg > CROSS_FOOD_CALCIUM_WARNING_MG;

      if (caFeDisplayPenaltyApplied) {
        anyCrossFoodCaWarning = true;
      }

      const displayAdjustedAbsorbedIronMg = caFeDisplayPenaltyApplied
        ? absorbedHemeMg +
          (absorbedNonHemeMg + bonusShare) * CROSS_FOOD_CALCIUM_DISPLAY_PENALTY
        : absorbedIronMg;

      const hasCarotenoids = mealHasCarotenoids(allocs);
      const badges: MealBiochemBadge[] = [];

      // Rule 1 Badge
      if (mealId === primaryIronMeal && mealEnhancerVitCMg >= 5) {
        vitCPlacedWithPrimaryIron = true;
        badges.push({
          type: 'vit_c_synergy',
          label: `Vit C + Iron Paired (+${bonusShare.toFixed(2)} mg Fe)`,
          detail: `${Math.round(mealEnhancerVitCMg)} mg effective enhancer Vitamin C co-placed with primary non-heme iron meal.`,
          severity: 'ok',
        });
      }

      // Rule 2 Badge
      if (
        (mealId === 'snack' || mealId === 'breakfast') &&
        allocs.some((a) => a.item.food.is_dairy)
      ) {
        badges.push({
          type: 'dairy_separated',
          label: 'Dairy Ca Separated',
          detail:
            'Dairy calcium scheduled away from iron-dominant Lunch & Dinner to prevent Ca²⁺/Fe²⁺ divalent competition.',
          severity: 'info',
        });
      }

      // Rule 3 Badge
      if (hasCarotenoids) {
        if (fatG >= CAROTENOID_FAT_MIN_G) {
          badges.push({
            type: 'fat_carotenoid_ok',
            label: `Micelle Fat OK (${fatG.toFixed(1)}g)`,
            detail: `Carotenoid meal includes ${fatG.toFixed(1)}g fat (≥5g required for 12:1 β-carotene micelle absorption).`,
            severity: 'ok',
          });
        } else {
          allCarotenoidMealsHaveFat = false;
          badges.push({
            type: 'fat_warning',
            label: `Low Micelle Fat (${fatG.toFixed(1)}g < 5g)`,
            detail:
              'Add grated pol, pol kiri, or a teaspoon of oil to improve β-carotene absorption.',
            severity: 'warning',
          });
        }
      }

      // Display-only cross-food Ca/Fe competition audit
      if (caFeDisplayPenaltyApplied) {
        badges.push({
          type: 'ca_fe_display_warning',
          label: `Cross-Food Ca Audit (${Math.round(crossFoodCalciumMg)}mg Ca)`,
          detail: `Cross-food meal calcium exceeds 300mg alongside non-heme iron; display-only absorbed iron adjusted from ${absorbedIronMg.toFixed(2)}mg to ${displayAdjustedAbsorbedIronMg.toFixed(2)}mg (no LP re-solve).`,
          severity: 'warning',
        });
      }

      return {
        id: mealId,
        title: MEAL_META[mealId].title,
        subtitle: MEAL_META[mealId].subtitle,
        portions,
        costLkr: Number(costLkr.toFixed(2)),
        totals: {
          kcal: Number(kcal.toFixed(0)),
          digestible_protein_g: Number(digestibleProteinG.toFixed(1)),
          fat_g: Number(fatG.toFixed(1)),
          carbs_g: Number(carbsG.toFixed(1)),
          fiber_g: Number(fiberG.toFixed(1)),
          raw_iron_mg: Number(rawIronMg.toFixed(2)),
          absorbed_iron_mg: Number(absorbedIronMg.toFixed(2)),
          display_adjusted_absorbed_iron_mg: Number(
            displayAdjustedAbsorbedIronMg.toFixed(2)
          ),
          raw_calcium_mg: Number(rawCalciumMg.toFixed(0)),
          cross_food_calcium_mg: Number(crossFoodCalciumMg.toFixed(0)),
          vit_a_carotenoid_rae_mcg: Number(vitACarotenoidRaeMcg.toFixed(0)),
          effective_vit_c_mg: Number(effectiveVitCMg.toFixed(1)),
        },
        hasCarotenoids,
        caFeDisplayPenaltyApplied,
        badges,
      };
    }
  );

  return {
    meals,
    rulesSummary: {
      vitCPlacedWithPrimaryIron,
      primaryIronMeal,
      dairySeparated,
      allCarotenoidMealsHaveFat,
      anyCrossFoodCaWarning,
    },
  };
}
