import { describe, expect, it } from 'vitest';
import foodsDataset from '../../data_bridge/foods';
import pricesDataset from '../../data_bridge/prices';
import profilesDataset from '../../data_bridge/profiles';
import { resolveAllPrices } from '../price_resolver';
import { optimizeDailyMeals } from '../optimizer';
import { splitDailyBasketIntoMeals } from '../meal_splitter';
import { buildBioavailabilityStatus } from '../bioavailability_status';
import { deriveProtocolRulesFromSolve } from '../protocol_rules';
import type { OptimizerSettings } from '../../types/nutrition';

const BASE_SETTINGS: OptimizerSettings = {
  profileId: 'lk_male_avg',
  dietMode: 'non_veg',
  includeDairyInStrictVeg: false,
  soakedPulses: false,
  teaCoffeeWithMeals: false,
  greensPrep: 'raw_sambola',
  plateMode: 'realistic',
  retailer: 'best_mix',
};

describe('Phase 1: Bioavailability Status Strip & Protocol Bridge', () => {
  it('builds all 4 interactive bioavailability pills with live metrics on a real solve', async () => {
    const profile = profilesDataset.profiles[BASE_SETTINGS.profileId];
    const resolved = resolveAllPrices(
      foodsDataset.foods,
      pricesDataset,
      BASE_SETTINGS.retailer,
      {}
    );
    const result = await optimizeDailyMeals(
      foodsDataset.foods,
      resolved,
      profile,
      BASE_SETTINGS
    );
    const split = splitDailyBasketIntoMeals(result);
    const pills = buildBioavailabilityStatus(result, split, profile, BASE_SETTINGS);

    expect(pills.map((p) => p.id)).toEqual([
      'fe_synergy',
      'fat_vit_a',
      'dairy_split',
      'retinol_safety',
    ]);
    for (const pill of pills) {
      expect(pill.metrics.length).toBeGreaterThanOrEqual(4);
      expect(pill.formula.length).toBeGreaterThan(5);
      expect(pill.note.length).toBeGreaterThan(10);
    }

    const retinolPill = pills.find((p) => p.id === 'retinol_safety')!;
    expect(retinolPill.tone).not.toBe('danger');
    expect(retinolPill.statusText).toMatch(/Safe|Near Cap/);
  });

  it('flags tea tannin dampening on Fe Synergy and retinol toxicity when over 3,000 mcg UL', async () => {
    const teaSettings: OptimizerSettings = {
      ...BASE_SETTINGS,
      teaCoffeeWithMeals: true,
    };
    const profile = profilesDataset.profiles[teaSettings.profileId];
    const resolved = resolveAllPrices(
      foodsDataset.foods,
      pricesDataset,
      teaSettings.retailer,
      {}
    );
    const result = await optimizeDailyMeals(
      foodsDataset.foods,
      resolved,
      profile,
      teaSettings
    );
    const split = splitDailyBasketIntoMeals(result);

    // Simulate an over-UL retinol total to test the danger state cleanly
    const overUlResult = {
      ...result,
      totals: {
        ...result.totals,
        retinol_mcg: 3450,
      },
    };

    const pills = buildBioavailabilityStatus(
      overUlResult,
      split,
      profile,
      teaSettings
    );
    const fePill = pills.find((p) => p.id === 'fe_synergy')!;
    const retinolPill = pills.find((p) => p.id === 'retinol_safety')!;

    expect(fePill.tone).toBe('warn');
    expect(fePill.metrics.some((m) => m.value.includes('0.55×'))).toBe(true);
    expect(retinolPill.tone).toBe('danger');
    expect(retinolPill.statusText).toBe('Over UL');
  });

  it('derives deterministic Protocol habit rules for Standard Non-Veg vs Strict Veg Soaked solves', async () => {
    const profile = profilesDataset.profiles.lk_female_avg;
    const strictVegSoaked: OptimizerSettings = {
      ...BASE_SETTINGS,
      profileId: 'lk_female_avg',
      dietMode: 'strict_veg',
      soakedPulses: true,
      teaCoffeeWithMeals: false,
      greensPrep: 'raw_sambola',
    };
    const resolved = resolveAllPrices(
      foodsDataset.foods,
      pricesDataset,
      strictVegSoaked.retailer,
      {}
    );
    const result = await optimizeDailyMeals(
      foodsDataset.foods,
      resolved,
      profile,
      strictVegSoaked
    );
    const split = splitDailyBasketIntoMeals(result);
    const derived = deriveProtocolRulesFromSolve(strictVegSoaked, result, split);

    const ids = derived.map((d) => d.rule.id);
    // Unique deterministic IDs
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id.startsWith('nutro_rule_')).toBe(true);
    }
    expect(ids).toContain('nutro_rule_tea');
    expect(ids).toContain('nutro_rule_b12');
    expect(ids).toContain('nutro_rule_soak');

    // When teaCoffeeWithMeals is ON, the "No tea/coffee" rule should not be emitted
    const derivedTeaOn = deriveProtocolRulesFromSolve(
      { ...strictVegSoaked, teaCoffeeWithMeals: true },
      result,
      split
    );
    expect(derivedTeaOn.map((d) => d.rule.id)).not.toContain('nutro_rule_tea');
  });
});
