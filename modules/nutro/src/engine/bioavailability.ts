import type {
  EffectiveNutrientsPer100g,
  FoodItem,
  OptimizerSettings,
} from '../types/nutrition';

/** Fixed heme-iron intestinal absorption rate (unaffected by tannins/phytates/Vit C). */
export const HEME_IRON_ABSORPTION_RATE = 0.25;

/** Tannin/polyphenol non-heme iron inhibition multiplier when tea/coffee is taken with meals. */
export const TEA_TANNIN_NON_HEME_MULTIPLIER = 0.55;

/** Provitamin A beta-carotene to Retinol Activity Equivalent (RAE) conversion divisor (12:1). */
export const BETA_CAROTENE_TO_RAE_DIVISOR = 12;

/**
 * Linearized Vitamin C -> Non-Heme Iron synergy bounds (Hallberg / Monsen model):
 * - Maximum boost capped at +80% over baseline absorbed non-heme iron (1.8x total)
 * - Marginal gain up to 0.016 mg extra absorbed iron per 1 mg effective enhancer Vitamin C
 */
export const VIT_C_IRON_MAX_BONUS_RATIO = 0.8;
export const VIT_C_IRON_MG_PER_MG_VIT_C = 0.016;

/** Display-only Hallberg cross-food Ca/Fe competition threshold & factor in meal splitter. */
export const CROSS_FOOD_CALCIUM_WARNING_MG = 300;
export const CROSS_FOOD_CALCIUM_DISPLAY_PENALTY = 0.75;

/**
 * Determine whether a food is eligible under the user's diet mode and dairy sub-toggle.
 */
export function isFoodAllowedForSettings(
  food: FoodItem,
  settings: OptimizerSettings
): boolean {
  if (!food.diet_allowed.includes(settings.dietMode)) {
    return false;
  }
  if (
    settings.dietMode === 'strict_veg' &&
    food.is_dairy &&
    !settings.includeDairyInStrictVeg
  ) {
    return false;
  }
  return true;
}

/**
 * Compute cooking-retention-adjusted and bioavailability-adjusted nutrients per 100g edible raw food.
 */
export function computeEffectivePer100g(
  food: FoodItem,
  settings: OptimizerSettings
): EffectiveNutrientsPer100g {
  const raw = food.raw_per_100g;
  const bio = food.bioavailability;
  const ret = food.cooking_retention;

  // 1. Digestible Protein via PDCAAS
  const digestibleProteinG = raw.protein_g * bio.protein_pdcaas;

  // 2. Vitamin A via explicit Retinol (1:1) + Beta-Carotene (12:1) conversion
  const carotenoidRae = raw.beta_carotene_mcg / BETA_CAROTENE_TO_RAE_DIVISOR;
  const rawVitARae = raw.retinol_mcg + carotenoidRae;
  const effectiveVitARae = rawVitARae;

  // 3. Vitamin C post-cooking retention (raw-capable greens toggle between raw_sambola & cooked_mallung)
  let vitCRetention = ret.vitamin_c_retention;
  if (ret.raw_capable_green) {
    vitCRetention =
      settings.greensPrep === 'raw_sambola'
        ? ret.vitamin_c_retention
        : ret.cooked_vitamin_c_retention;
  }
  const effectiveVitCMg = raw.vitamin_c_mg * vitCRetention;
  const enhancerVitCMg = bio.vit_c_iron_enhancer ? effectiveVitCMg : 0;

  // 4. Vitamin B12 post-cooking retention
  const effectiveB12Mcg = raw.vitamin_b12_mcg * ret.b_vitamin_retention;

  // 5. Bioavailable Iron (Heme fraction unaffected by tannins/soaking; non-heme affected)
  const hemeRawMg = raw.iron_mg * bio.heme_iron_fraction;
  const nonHemeRawMg = raw.iron_mg * (1 - bio.heme_iron_fraction);

  const absorbedHemeIronMg = hemeRawMg * HEME_IRON_ABSORPTION_RATE;

  const soakIronMult =
    settings.soakedPulses && bio.soakable ? bio.soak_iron_multiplier : 1.0;
  const teaTanninMult = settings.teaCoffeeWithMeals
    ? TEA_TANNIN_NON_HEME_MULTIPLIER
    : 1.0;

  const nonHemeAbsRate = Math.min(
    0.35,
    bio.iron_base_absorption * soakIronMult * teaTanninMult
  );
  const absorbedNonHemeIronMg = nonHemeRawMg * nonHemeAbsRate;
  const absorbedIronBaseMg = absorbedHemeIronMg + absorbedNonHemeIronMg;

  const vitCEligibleNonHemeMg = bio.vit_c_iron_boost_eligible
    ? absorbedNonHemeIronMg
    : 0;

  // 6. Bioavailable Zinc (soaking reduces phytate inhibition)
  const soakZincMult =
    settings.soakedPulses && bio.soakable ? bio.soak_zinc_multiplier : 1.0;
  const zincAbsRate = Math.min(0.6, bio.zinc_base_absorption * soakZincMult);
  const absorbedZincMg = raw.zinc_mg * zincAbsRate;

  // 7. Bioavailable Calcium (oxalate/phytate penalties baked into calcium_base_absorption)
  const absorbedCalciumMg = raw.calcium_mg * bio.calcium_base_absorption;

  // 8. Splittable cooking fat (pol, pol kiri, oils)
  const splittableFatG = food.is_splittable_fat ? raw.fat_g : 0;

  const effectiveIronPct =
    raw.iron_mg > 0 ? (absorbedIronBaseMg / raw.iron_mg) * 100 : 0;
  const effectiveZincPct =
    raw.zinc_mg > 0 ? (absorbedZincMg / raw.zinc_mg) * 100 : 0;

  return {
    kcal: raw.kcal,
    raw_protein_g: raw.protein_g,
    digestible_protein_g: digestibleProteinG,
    carbs_g: raw.carbs_g,
    fat_g: raw.fat_g,
    saturated_fat_g: raw.saturated_fat_g,
    splittable_fat_g: splittableFatG,
    fiber_g: raw.fiber_g,
    sodium_mg: raw.sodium_mg,
    raw_iron_mg: raw.iron_mg,
    absorbed_heme_iron_mg: absorbedHemeIronMg,
    absorbed_non_heme_iron_mg: absorbedNonHemeIronMg,
    absorbed_iron_base_mg: absorbedIronBaseMg,
    vit_c_eligible_non_heme_iron_mg: vitCEligibleNonHemeMg,
    raw_zinc_mg: raw.zinc_mg,
    absorbed_zinc_mg: absorbedZincMg,
    raw_calcium_mg: raw.calcium_mg,
    absorbed_calcium_mg: absorbedCalciumMg,
    retinol_mcg: raw.retinol_mcg,
    beta_carotene_mcg: raw.beta_carotene_mcg,
    raw_vit_a_rae_mcg: rawVitARae,
    effective_vit_a_rae_mcg: effectiveVitARae,
    raw_vit_c_mg: raw.vitamin_c_mg,
    effective_vit_c_mg: effectiveVitCMg,
    enhancer_vit_c_mg: enhancerVitCMg,
    raw_b12_mcg: raw.vitamin_b12_mcg,
    effective_b12_mcg: effectiveB12Mcg,
    effective_iron_absorption_pct: effectiveIronPct,
    effective_zinc_absorption_pct: effectiveZincPct,
    effective_vit_c_retention_pct: vitCRetention * 100,
  };
}
