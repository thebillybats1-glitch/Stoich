import { describe, expect, it } from 'vitest';
import foodsJson from '../../../data/foods_lk.json';
import profilesJson from '../../../data/profiles_lk.json';
import pricesJson from '../../../data/prices_latest.json';
import type {
  FoodsDataset,
  OptimizerSettings,
  PricesDataset,
  ProfilesDataset,
} from '../../types/nutrition';
import { computeEffectivePer100g } from '../bioavailability';
import { optimizeDailyMeals } from '../optimizer';
import { splitDailyBasketIntoMeals } from '../meal_splitter';
import {
  getCorruptedRetailers,
  purchasePriceToPer100gEdible,
  resolveAllPrices,
} from '../price_resolver';
import { sanitizePriceOverridesMap } from '../../storage/overrides';
import { DEFAULT_SETTINGS, sanitizePresetState } from '../../storage/settings';

const foodsData = foodsJson as unknown as FoodsDataset;
const profilesData = profilesJson as unknown as ProfilesDataset;
const pricesData = pricesJson as unknown as PricesDataset;

const baseSettings: OptimizerSettings = {
  profileId: 'lk_male_avg',
  dietMode: 'non_veg',
  includeDairyInStrictVeg: false,
  soakedPulses: false,
  teaCoffeeWithMeals: false,
  greensPrep: 'raw_sambola',
  plateMode: 'realistic',
  retailer: 'best_mix',
};

describe('Bioavailability & Price Resolution Engine', () => {
  it('computes 12:1 beta-carotene -> RAE and raw vs cooked greens Vitamin C retention accurately', () => {
    const gotukola = foodsData.foods.find((f) => f.id === 'gotukola_fresh')!;
    const rawEff = computeEffectivePer100g(gotukola, {
      ...baseSettings,
      greensPrep: 'raw_sambola',
    });
    const cookedEff = computeEffectivePer100g(gotukola, {
      ...baseSettings,
      greensPrep: 'cooked_mallung',
    });

    // 5304 mcg beta-carotene / 12 = 442 mcg RAE
    expect(rawEff.effective_vit_a_rae_mcg).toBeCloseTo(442, 1);
    expect(rawEff.effective_vit_c_mg).toBeCloseTo(48.5, 1);
    expect(cookedEff.effective_vit_c_mg).toBeCloseTo(24.25, 1);
  });

  it('applies 0.55x tea tannin penalty ONLY to non-heme iron, leaving heme iron unaffected', () => {
    const liver = foodsData.foods.find((f) => f.id === 'chicken_liver')!;
    const dhal = foodsData.foods.find((f) => f.id === 'dhal_red_lentil')!;

    const liverNoTea = computeEffectivePer100g(liver, {
      ...baseSettings,
      teaCoffeeWithMeals: false,
    });
    const liverTea = computeEffectivePer100g(liver, {
      ...baseSettings,
      teaCoffeeWithMeals: true,
    });

    expect(liverTea.absorbed_heme_iron_mg).toBeCloseTo(
      liverNoTea.absorbed_heme_iron_mg,
      5
    );
    expect(liverTea.absorbed_non_heme_iron_mg).toBeCloseTo(
      liverNoTea.absorbed_non_heme_iron_mg * 0.55,
      5
    );

    const dhalNoTea = computeEffectivePer100g(dhal, {
      ...baseSettings,
      teaCoffeeWithMeals: false,
    });
    const dhalTea = computeEffectivePer100g(dhal, {
      ...baseSettings,
      teaCoffeeWithMeals: true,
    });
    expect(dhalTea.absorbed_iron_base_mg).toBeCloseTo(
      dhalNoTea.absorbed_iron_base_mg * 0.55,
      5
    );
  });

  it('applies soaking multipliers to both iron and zinc on soakable pulses', () => {
    const dhal = foodsData.foods.find((f) => f.id === 'dhal_red_lentil')!;
    const unsoaked = computeEffectivePer100g(dhal, {
      ...baseSettings,
      soakedPulses: false,
    });
    const soaked = computeEffectivePer100g(dhal, {
      ...baseSettings,
      soakedPulses: true,
    });

    expect(soaked.absorbed_iron_base_mg).toBeCloseTo(
      unsoaked.absorbed_iron_base_mg * dhal.bioavailability.soak_iron_multiplier,
      5
    );
    expect(soaked.absorbed_zinc_mg).toBeCloseTo(
      unsoaked.absorbed_zinc_mg * dhal.bioavailability.soak_zinc_multiplier,
      5
    );
  });

  it('derives fresh pol kiri price automatically when fresh coconut (pol) is overridden in local Pola', () => {
    const pol = foodsData.foods.find((f) => f.id === 'pol_grated_fresh')!;
    const overrides = {
      pol_grated_fresh: {
        food_id: 'pol_grated_fresh',
        purchase_unit_price_lkr: 100,
        lkr_per_100g_edible: purchasePriceToPer100gEdible(100, pol),
        updated_at: new Date().toISOString(),
      },
    };
    const resolved = resolveAllPrices(
      foodsData.foods,
      pricesData,
      'best_mix',
      overrides
    );

    // 100 LKR nut / 3.5 (350g kernel) = 28.57 LKR/100g grated pol
    expect(resolved.pol_grated_fresh.lkr_per_100g_edible).toBeCloseTo(28.57, 1);
    // 100 LKR nut / 4.0 (400ml extract) = 25.00 LKR/100ml pol kiri
    expect(resolved.pol_kiri_fresh.lkr_per_100g_edible).toBeCloseTo(25.0, 1);
    expect(resolved.pol_kiri_fresh.is_overridden).toBe(true);
  });

  it('keeps data/prices_latest.json free of flat Rs. 202 Keells corruption and rejects poisoned feeds at runtime', () => {
    expect(getCorruptedRetailers(pricesData).size).toBe(0);

    // No two unrelated pack sizes in KLS share a hardcoded Rs. 202 fallback price
    const kls202Packs = new Set<string>();
    for (const entry of Object.values(pricesData.items)) {
      const k = entry.quotes.keells;
      if (k && k.raw_price_lkr === 202) {
        kls202Packs.add(entry.seed.pack_label);
      }
    }
    expect(kls202Packs.size).toBeLessThan(2);

    // Synthetic poisoned Keells feed (Rs. 202 across unrelated pack sizes) must fall back cleanly
    const poisoned: PricesDataset = structuredClone(pricesData);
    for (const fid of [
      'oats_rolled',
      'sprats_dry_haalmasso',
      'curd_buffalo',
      'coconut_oil',
      'mung_beans',
      'kadala_chickpea',
    ]) {
      const entry = poisoned.items[fid];
      entry.quotes.keells = {
        raw_price_lkr: 202,
        pack_label: '25',
        lkr_per_100g_edible: 20.2,
        status: 'live',
        last_verified_at: '2026-12-24T08:07:50+00:00',
      };
    }

    expect(getCorruptedRetailers(poisoned).has('keells')).toBe(true);
    const resolvedBest = resolveAllPrices(foodsData.foods, poisoned, 'best_mix', {});
    expect(resolvedBest.oats_rolled.source).not.toBe('keells');
    expect(resolvedBest.oats_rolled.purchase_unit_price_lkr).not.toBe(202);
    expect(resolvedBest.mung_beans.purchase_unit_price_lkr).toBeGreaterThan(500);

    // Even when user selects Keells explicitly, poisoned quotes fall back to verified prices
    const resolvedKls = resolveAllPrices(foodsData.foods, poisoned, 'keells', {});
    expect(resolvedKls.coconut_oil.purchase_unit_price_lkr).not.toBe(202);
    expect(resolvedKls.sprats_dry_haalmasso.purchase_unit_price_lkr).not.toBe(202);
  });
});

describe('HiGHS WASM LP/MILP Optimizer & Meal Splitter', () => {
  it('solves Male Non-Veg Realistic Plate cleanly with all constraints met and liver <= 25g', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const profile = profilesData.profiles.lk_male_avg;
    const res = await optimizeDailyMeals(
      foodsData.foods,
      prices,
      profile,
      baseSettings
    );

    expect(res.status).toBe('optimal');
    expect(res.deficits).toHaveLength(0);
    expect(res.totalCostLkr).toBeGreaterThan(150);
    expect(res.totalCostLkr).toBeLessThan(1200);
    expect(res.totals.kcal).toBeGreaterThanOrEqual(2099);
    expect(res.totals.kcal).toBeLessThanOrEqual(2301);
    expect(res.totals.splittable_fat_g).toBeGreaterThanOrEqual(14.9);
    expect(res.totals.fiber_g).toBeGreaterThanOrEqual(24.9);
    expect(res.totals.sodium_mg).toBeLessThanOrEqual(2301);
    expect(res.totals.retinol_mcg).toBeLessThanOrEqual(3001);

    const liver = res.items.find((i) => i.food.id === 'chicken_liver');
    if (liver) {
      expect(liver.grams).toBeLessThanOrEqual(25.01);
    }

    // Discrete rounding check on eggs & limes
    const egg = res.items.find((i) => i.food.id === 'egg_chicken');
    if (egg) {
      expect(egg.grams % 50).toBeCloseTo(0, 5);
    }
    const lime = res.items.find((i) => i.food.id === 'lime_dehi');
    if (lime) {
      expect(lime.grams % 9).toBeCloseTo(0, 5);
    }
  });

  it('solves Female Non-Veg & Egg-Veg cleanly and keeps Strict Cheapest <= Realistic Plate cost', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const female = profilesData.profiles.lk_female_avg;

    const realistic = await optimizeDailyMeals(foodsData.foods, prices, female, {
      ...baseSettings,
      profileId: 'lk_female_avg',
      dietMode: 'non_veg',
      plateMode: 'realistic',
    });
    const strictCheap = await optimizeDailyMeals(foodsData.foods, prices, female, {
      ...baseSettings,
      profileId: 'lk_female_avg',
      dietMode: 'non_veg',
      plateMode: 'strict_cheapest',
    });

    expect(realistic.status).toBe('optimal');
    expect(strictCheap.status).toBe('optimal');
    expect(strictCheap.totalCostLkr).toBeLessThanOrEqual(
      realistic.totalCostLkr + 0.5
    );
    expect(realistic.totals.absorbed_iron_total_mg).toBeGreaterThanOrEqual(2.89);

    const eggVeg = await optimizeDailyMeals(foodsData.foods, prices, female, {
      ...baseSettings,
      profileId: 'lk_female_avg',
      dietMode: 'egg_veg',
      plateMode: 'realistic',
    });
    expect(eggVeg.status).toBe('optimal');
    expect(
      eggVeg.items.every((i) => i.food.diet_allowed.includes('egg_veg'))
    ).toBe(true);
  });

  it('uses explicit Vitamin B12 tablet in Plant-Only Strict Veg mode and never crashes under Tea/Coffee stress case', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const female = profilesData.profiles.lk_female_avg;

    const strictVeg = await optimizeDailyMeals(foodsData.foods, prices, female, {
      ...baseSettings,
      profileId: 'lk_female_avg',
      dietMode: 'strict_veg',
      includeDairyInStrictVeg: false,
      teaCoffeeWithMeals: false,
    });

    expect(strictVeg.status).toBe('optimal');
    expect(strictVeg.usedB12Supplement).toBe(true);
    expect(strictVeg.items.some((i) => i.food.is_dairy)).toBe(false);
    expect(strictVeg.totals.effective_b12_mcg).toBeGreaterThanOrEqual(2.4);

    // Extreme stress test: Female + Strict Veg + Tea ON (0.55x) + Unsoaked -> Goal Programming returns graceful result
    const teaStress = await optimizeDailyMeals(foodsData.foods, prices, female, {
      ...baseSettings,
      profileId: 'lk_female_avg',
      dietMode: 'strict_veg',
      includeDairyInStrictVeg: false,
      teaCoffeeWithMeals: true,
      soakedPulses: false,
    });
    expect(teaStress.status).not.toBe('error');
    expect(teaStress.items.length).toBeGreaterThan(0);
  });

  it('enforces meal splitter rules: Dairy separated from Lunch/Dinner & Carotenoid meals >= 5g fat', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const male = profilesData.profiles.lk_male_avg;
    const eggVeg = await optimizeDailyMeals(foodsData.foods, prices, male, {
      ...baseSettings,
      profileId: 'lk_male_avg',
      dietMode: 'egg_veg',
    });

    const split = splitDailyBasketIntoMeals(eggVeg);
    expect(split.meals).toHaveLength(4);
    expect(split.rulesSummary.dairySeparated).toBe(true);
    expect(split.rulesSummary.allCarotenoidMealsHaveFat).toBe(true);

    for (const meal of split.meals) {
      if (meal.id === 'lunch' || meal.id === 'dinner') {
        expect(meal.portions.some((p) => p.food.is_dairy)).toBe(false);
      }
      if (meal.hasCarotenoids) {
        expect(meal.totals.fat_g).toBeGreaterThanOrEqual(5.0);
      }
    }
  });

  it('produces realistic Sri Lankan budgets across all profile × diet × prep combinations', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const scenarios: Array<{ label: string; patch: Partial<OptimizerSettings> }> = [
      { label: 'Male Non-Veg Realistic', patch: { profileId: 'lk_male_avg', dietMode: 'non_veg' } },
      { label: 'Male Egg-Veg Realistic', patch: { profileId: 'lk_male_avg', dietMode: 'egg_veg' } },
      { label: 'Male Strict Veg (Plant+B12)', patch: { profileId: 'lk_male_avg', dietMode: 'strict_veg', includeDairyInStrictVeg: false } },
      { label: 'Male Strict Veg (With Dairy)', patch: { profileId: 'lk_male_avg', dietMode: 'strict_veg', includeDairyInStrictVeg: true } },
      { label: 'Female Non-Veg Realistic', patch: { profileId: 'lk_female_avg', dietMode: 'non_veg' } },
      { label: 'Female Egg-Veg Realistic', patch: { profileId: 'lk_female_avg', dietMode: 'egg_veg' } },
      { label: 'Female Strict Veg (Plant+B12)', patch: { profileId: 'lk_female_avg', dietMode: 'strict_veg', includeDairyInStrictVeg: false } },
      { label: 'Female Strict Veg + Soaked + Tea ON', patch: { profileId: 'lk_female_avg', dietMode: 'strict_veg', includeDairyInStrictVeg: false, soakedPulses: true, teaCoffeeWithMeals: true } },
      { label: 'Male Non-Veg Cooked Mallung', patch: { profileId: 'lk_male_avg', dietMode: 'non_veg', greensPrep: 'cooked_mallung' } },
      { label: 'Male Non-Veg Strict Cheapest', patch: { profileId: 'lk_male_avg', dietMode: 'non_veg', plateMode: 'strict_cheapest' } },
    ];

    for (const s of scenarios) {
      const cfg: OptimizerSettings = { ...baseSettings, ...s.patch };
      const profile = profilesData.profiles[cfg.profileId];
      const res = await optimizeDailyMeals(foodsData.foods, prices, profile, cfg);
      expect(res.status).not.toBe('error');
      expect(res.totalCostLkr).toBeGreaterThan(150);
      expect(res.totals.retinol_mcg).toBeLessThanOrEqual(3001);

      const split = splitDailyBasketIntoMeals(res);
      expect(split.rulesSummary.dairySeparated).toBe(true);
      expect(split.rulesSummary.allCarotenoidMealsHaveFat).toBe(true);

      // In Realistic SL Plate mode, enforce practical cookable portion floors & <= 2 pulses per meal slot
      if (cfg.plateMode === 'realistic') {
        for (const meal of split.meals) {
          const distinctPulses = meal.portions.filter(
            (p) => p.food.category === 'pulse_legume'
          ).length;
          expect(distinctPulses).toBeLessThanOrEqual(2);

          for (const portion of meal.portions) {
            if (
              portion.food.category === 'grain_staple' ||
              portion.food.category === 'pulse_legume'
            ) {
              expect(portion.grams).toBeGreaterThanOrEqual(19.5);
            }
          }
        }
      }
    }
  });
});

describe('Security & Input Hygiene Guards', () => {
  it('sanitizes corrupted localStorage price overrides and rejects prototype pollution, NaN, Infinity, and out-of-range prices', () => {
    const allowed = new Set(foodsData.foods.map((f) => f.id));
    const maliciousPayload = JSON.parse(
      '{"__proto__":{"food_id":"__proto__","purchase_unit_price_lkr":100,"lkr_per_100g_edible":10,"updated_at":"2026-01-01T00:00:00Z"},"dhal_red_lentil":{"food_id":"dhal_red_lentil","purchase_unit_price_lkr":420,"lkr_per_100g_edible":42,"updated_at":"2026-01-01T00:00:00Z"},"egg_chicken":{"food_id":"egg_chicken","purchase_unit_price_lkr":-50,"lkr_per_100g_edible":-100,"updated_at":"bad-date"},"oats_rolled":{"food_id":"oats_rolled","purchase_unit_price_lkr":999999999,"lkr_per_100g_edible":999999,"updated_at":"2026-01-01T00:00:00Z"},"unknown_food":{"food_id":"unknown_food","purchase_unit_price_lkr":100,"lkr_per_100g_edible":10,"updated_at":"2026-01-01T00:00:00Z"}}'
    );
    maliciousPayload.pol_grated_fresh = {
      food_id: 'pol_grated_fresh',
      purchase_unit_price_lkr: Number.POSITIVE_INFINITY,
      lkr_per_100g_edible: Number.NaN,
      updated_at: '2026-01-01T00:00:00Z',
    };

    const clean = sanitizePriceOverridesMap(maliciousPayload, allowed);
    expect(Object.keys(clean)).toEqual(['dhal_red_lentil']);
    expect(clean.dhal_red_lentil.purchase_unit_price_lkr).toBe(420);
    expect(Object.prototype.hasOwnProperty.call(clean, '__proto__')).toBe(false);

    // Non-object storage values fall back to empty map
    expect(sanitizePriceOverridesMap(null, allowed)).toEqual({});
    expect(sanitizePriceOverridesMap(['bad'], allowed)).toEqual({});
    expect(sanitizePriceOverridesMap('corrupted', allowed)).toEqual({});
  });

  it('sanitizes corrupted preset settings safely back to defaults', () => {
    const fallback = sanitizePresetState('not-an-object');
    expect(fallback.settings).toEqual(DEFAULT_SETTINGS);
    expect(fallback.horizonDays).toBe(1);

    const partial = sanitizePresetState({
      settings: {
        profileId: 'invalid_profile',
        dietMode: 'strict_veg',
        soakedPulses: 'yes',
        teaCoffeeWithMeals: true,
        retailer: 'malicious_store',
      },
      horizonDays: 99,
    });
    expect(partial.settings.profileId).toBe(DEFAULT_SETTINGS.profileId);
    expect(partial.settings.dietMode).toBe('strict_veg');
    expect(partial.settings.soakedPulses).toBe(false);
    expect(partial.settings.teaCoffeeWithMeals).toBe(true);
    expect(partial.settings.retailer).toBe('best_mix');
    expect(partial.horizonDays).toBe(1);
  });

  it('guards HiGHS WASM solver against NaN, Infinity, negative prices, and extreme targets without crashing', async () => {
    const prices = resolveAllPrices(foodsData.foods, pricesData, 'best_mix', {});
    const poisonedPrices = {
      ...prices,
      dhal_red_lentil: {
        ...prices.dhal_red_lentil,
        lkr_per_100g_edible: Number.NaN,
        purchase_unit_price_lkr: Number.NaN,
      },
      oats_rolled: {
        ...prices.oats_rolled,
        lkr_per_100g_edible: Number.POSITIVE_INFINITY,
        purchase_unit_price_lkr: Number.POSITIVE_INFINITY,
      },
      egg_chicken: {
        ...prices.egg_chicken,
        lkr_per_100g_edible: -100,
        purchase_unit_price_lkr: -50,
      },
    };

    const extremeProfile = structuredClone(profilesData.profiles.lk_male_avg);
    extremeProfile.daily_targets_effective.kcal_min = Number.NaN;
    extremeProfile.daily_targets_effective.kcal_max = -500;
    extremeProfile.daily_targets_effective.absorbed_iron_mg = 999_999;

    const res = await optimizeDailyMeals(
      foodsData.foods,
      poisonedPrices,
      extremeProfile,
      baseSettings
    );

    expect(res.status).not.toBe('error');
    expect(Number.isFinite(res.totalCostLkr)).toBe(true);
    expect(res.totalCostLkr).toBeGreaterThan(0);
    expect(purchasePriceToPer100gEdible(Number.NaN, foodsData.foods[0])).toBe(0);
    expect(purchasePriceToPer100gEdible(-25, foodsData.foods[0])).toBe(0);
  });
});
