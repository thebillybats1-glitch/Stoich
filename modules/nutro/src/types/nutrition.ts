export type ProfileId = 'lk_male_avg' | 'lk_female_avg';
export type DietMode = 'non_veg' | 'egg_veg' | 'strict_veg';
export type GreensPrepMode = 'raw_sambola' | 'cooked_mallung';
export type PlateMode = 'realistic' | 'strict_cheapest';
export type RetailerSelection = 'best_mix' | 'cargills' | 'keells' | 'arpico';
export type RetailerId = 'cargills' | 'keells' | 'arpico';
export type PriceStatus = 'live' | 'cached' | 'seed_fallback' | 'user_override';
export type MealSlotId = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type FoodCategory =
  | 'grain_staple'
  | 'pulse_legume'
  | 'leafy_green'
  | 'vegetable'
  | 'fruit'
  | 'fish_seafood'
  | 'meat_poultry'
  | 'egg'
  | 'dairy'
  | 'fat_coconut'
  | 'nut_seed'
  | 'packaged_protein'
  | 'condiment_acid'
  | 'supplement';

export type SeparationTag =
  | 'iron_rich'
  | 'vit_a_carotenoid'
  | 'dairy_calcium'
  | 'vit_c_enhancer'
  | 'splittable_fat'
  | 'heme_iron';

export interface DailyTargetsEffective {
  kcal_min: number;
  kcal_max: number;
  digestible_protein_g: number;
  min_total_fat_g: number;
  min_splittable_fat_g: number;
  fiber_g: number;
  max_sodium_mg: number;
  absorbed_iron_mg: number;
  absorbed_zinc_mg: number;
  absorbed_calcium_mg: number;
  vitamin_a_rae_mcg: number;
  max_retinol_mcg: number;
  effective_vitamin_c_mg: number;
  vitamin_b12_mcg: number;
}

export interface DemographicProfile {
  id: ProfileId;
  label: string;
  subtitle: string;
  sex: 'male' | 'female';
  avg_height_cm: number;
  target_weight_kg: number;
  daily_targets_effective: DailyTargetsEffective;
}

export interface ProfilesDataset {
  schema_version: string;
  bmi_standard: string;
  profiles: Record<ProfileId, DemographicProfile>;
}

export interface RawNutrientsPer100g {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  fiber_g: number;
  sodium_mg: number;
  iron_mg: number;
  zinc_mg: number;
  calcium_mg: number;
  retinol_mcg: number;
  beta_carotene_mcg: number;
  vitamin_c_mg: number;
  vitamin_b12_mcg: number;
}

export interface CookingRetention {
  default_prep:
    | 'raw_sambola'
    | 'raw_fresh'
    | 'cooked_curry'
    | 'cooked_boiled'
    | 'cooked_mallung'
    | 'supplement';
  raw_capable_green: boolean;
  vitamin_c_retention: number;
  cooked_vitamin_c_retention: number;
  b_vitamin_retention: number;
}

export interface BioavailabilityProfile {
  protein_pdcaas: number;
  iron_base_absorption: number;
  heme_iron_fraction: number;
  is_heme_iron: boolean;
  zinc_base_absorption: number;
  calcium_base_absorption: number;
  phytate_tier: 'none' | 'low' | 'moderate' | 'high';
  oxalate_tier: 'none' | 'low' | 'moderate' | 'high';
  requires_fat_for_vit_a: boolean;
  soakable: boolean;
  soak_iron_multiplier: number;
  soak_zinc_multiplier: number;
  vit_c_iron_boost_eligible: boolean;
  vit_c_iron_enhancer: boolean;
}

export interface FoodItem {
  id: string;
  name: string;
  local_name: string;
  category: FoodCategory;
  diet_allowed: DietMode[];
  is_dairy: boolean;
  is_splittable_fat: boolean;
  is_supplement: boolean;
  is_packaged_brand: boolean;
  derived_from_food_id?: string;
  edible_portion_ratio: number;
  purchase_unit_label: string;
  purchase_unit_gross_g: number;
  purchase_unit_edible_g: number;
  unit_step_g?: number;
  unit_display_name?: string;
  min_daily_g: number;
  max_daily_g: number;
  meal_roles: MealSlotId[];
  meal_separation_tags: SeparationTag[];
  raw_per_100g: RawNutrientsPer100g;
  cooking_retention: CookingRetention;
  bioavailability: BioavailabilityProfile;
}

export interface FoodsDataset {
  schema_version: string;
  notes: string;
  foods: FoodItem[];
}

export interface RetailerPriceQuote {
  raw_price_lkr: number;
  pack_label: string;
  lkr_per_100g_edible: number;
  status: Exclude<PriceStatus, 'user_override'>;
  last_verified_at: string;
  product_url?: string;
}

export interface FoodPriceEntry {
  food_id: string;
  quotes: Partial<Record<RetailerId, RetailerPriceQuote>>;
  seed: RetailerPriceQuote;
  best_lkr_per_100g_edible: number;
  best_source: RetailerId | 'seed';
}

export interface PricesDataset {
  schema_version: string;
  generated_at: string;
  location: string;
  currency: 'LKR';
  retailer_run_status: Record<
    RetailerId,
    {
      status: 'live' | 'partial' | 'blocked_fallback' | 'seed_only';
      last_attempt_at: string;
      live_items: number;
      note?: string;
    }
  >;
  items: Record<string, FoodPriceEntry>;
}

export interface ResolvedPrice {
  food_id: string;
  lkr_per_100g_edible: number;
  purchase_unit_price_lkr: number;
  source: RetailerId | 'seed' | 'pola_override';
  status: PriceStatus;
  pack_label: string;
  last_verified_at: string;
  is_overridden: boolean;
}

export interface UserPriceOverride {
  food_id: string;
  /** Stored as LKR per 100g edible so solver math stays uniform */
  lkr_per_100g_edible: number;
  /** User-entered purchase-unit LKR for crisp drawer editing */
  purchase_unit_price_lkr: number;
  updated_at: string;
}

export interface OptimizerSettings {
  profileId: ProfileId;
  dietMode: DietMode;
  includeDairyInStrictVeg: boolean;
  soakedPulses: boolean;
  teaCoffeeWithMeals: boolean;
  greensPrep: GreensPrepMode;
  plateMode: PlateMode;
  retailer: RetailerSelection;
}

export interface EffectiveNutrientsPer100g {
  kcal: number;
  raw_protein_g: number;
  digestible_protein_g: number;
  carbs_g: number;
  fat_g: number;
  saturated_fat_g: number;
  splittable_fat_g: number;
  fiber_g: number;
  sodium_mg: number;
  raw_iron_mg: number;
  absorbed_heme_iron_mg: number;
  absorbed_non_heme_iron_mg: number;
  absorbed_iron_base_mg: number;
  vit_c_eligible_non_heme_iron_mg: number;
  raw_zinc_mg: number;
  absorbed_zinc_mg: number;
  raw_calcium_mg: number;
  absorbed_calcium_mg: number;
  retinol_mcg: number;
  beta_carotene_mcg: number;
  raw_vit_a_rae_mcg: number;
  effective_vit_a_rae_mcg: number;
  raw_vit_c_mg: number;
  effective_vit_c_mg: number;
  enhancer_vit_c_mg: number;
  raw_b12_mcg: number;
  effective_b12_mcg: number;
  effective_iron_absorption_pct: number;
  effective_zinc_absorption_pct: number;
  effective_vit_c_retention_pct: number;
}

export interface BasketItem {
  food: FoodItem;
  grams: number;
  discreteUnits?: number;
  costLkr: number;
  resolvedPrice: ResolvedPrice;
  per100g: EffectiveNutrientsPer100g;
  rawTotals: {
    kcal: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    saturated_fat_g: number;
    fiber_g: number;
    sodium_mg: number;
    iron_mg: number;
    zinc_mg: number;
    calcium_mg: number;
    retinol_mcg: number;
    beta_carotene_mcg: number;
    vit_a_rae_mcg: number;
    vit_c_mg: number;
    b12_mcg: number;
  };
  effectiveTotals: {
    kcal: number;
    digestible_protein_g: number;
    fat_g: number;
    splittable_fat_g: number;
    fiber_g: number;
    sodium_mg: number;
    absorbed_iron_base_mg: number;
    absorbed_zinc_mg: number;
    absorbed_calcium_mg: number;
    retinol_mcg: number;
    vit_a_rae_mcg: number;
    effective_vit_c_mg: number;
    enhancer_vit_c_mg: number;
    effective_b12_mcg: number;
  };
}

export interface NutrientDeficit {
  nutrientKey: string;
  label: string;
  target: number;
  actual: number;
  unit: string;
  direction: 'below_min' | 'above_max';
  explanation: string;
}

export interface DailyOptimizationResult {
  status: 'optimal' | 'optimal_with_deficits' | 'error';
  errorMessage?: string;
  solveTimeMs: number;
  totalCostLkr: number;
  items: BasketItem[];
  ironVitCBonusMg: number;
  totals: {
    kcal: number;
    carbs_g: number;
    fat_g: number;
    saturated_fat_g: number;
    splittable_fat_g: number;
    fiber_g: number;
    sodium_mg: number;
    raw_protein_g: number;
    digestible_protein_g: number;
    raw_iron_mg: number;
    absorbed_iron_base_mg: number;
    absorbed_iron_total_mg: number;
    raw_zinc_mg: number;
    absorbed_zinc_mg: number;
    raw_calcium_mg: number;
    absorbed_calcium_mg: number;
    retinol_mcg: number;
    beta_carotene_mcg: number;
    raw_vit_a_rae_mcg: number;
    effective_vit_a_rae_mcg: number;
    raw_vit_c_mg: number;
    effective_vit_c_mg: number;
    raw_b12_mcg: number;
    effective_b12_mcg: number;
  };
  deficits: NutrientDeficit[];
  usedB12Supplement: boolean;
}

export interface MealPortion {
  food: FoodItem;
  grams: number;
  costLkr: number;
  displayAmount: string;
  reasonTag?: string;
}

export interface MealBiochemBadge {
  type: 'vit_c_synergy' | 'dairy_separated' | 'fat_carotenoid_ok' | 'ca_fe_display_warning' | 'fat_warning';
  label: string;
  detail: string;
  severity: 'ok' | 'info' | 'warning';
}

export interface SplitMeal {
  id: MealSlotId;
  title: string;
  subtitle: string;
  portions: MealPortion[];
  costLkr: number;
  totals: {
    kcal: number;
    digestible_protein_g: number;
    fat_g: number;
    carbs_g: number;
    fiber_g: number;
    raw_iron_mg: number;
    absorbed_iron_mg: number;
    display_adjusted_absorbed_iron_mg: number;
    raw_calcium_mg: number;
    cross_food_calcium_mg: number;
    vit_a_carotenoid_rae_mcg: number;
    effective_vit_c_mg: number;
  };
  hasCarotenoids: boolean;
  caFeDisplayPenaltyApplied: boolean;
  badges: MealBiochemBadge[];
}

export interface MealPlanSplitResult {
  meals: SplitMeal[];
  rulesSummary: {
    vitCPlacedWithPrimaryIron: boolean;
    primaryIronMeal: MealSlotId;
    dairySeparated: boolean;
    allCarotenoidMealsHaveFat: boolean;
    anyCrossFoodCaWarning: boolean;
  };
}
