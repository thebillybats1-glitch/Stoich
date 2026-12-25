import loadHighs, { type Highs } from 'highs';
import type {
  BasketItem,
  DailyOptimizationResult,
  DemographicProfile,
  EffectiveNutrientsPer100g,
  FoodItem,
  NutrientDeficit,
  OptimizerSettings,
  ResolvedPrice,
} from '../types/nutrition';
import {
  computeEffectivePer100g,
  isFoodAllowedForSettings,
  VIT_C_IRON_MAX_BONUS_RATIO,
  VIT_C_IRON_MG_PER_MG_VIT_C,
} from './bioavailability';

let highsPromise: Promise<Highs> | null = null;

const MAX_SOLVER_PRICE_LKR = 100_000;
const MIN_SOLVER_PRICE_LKR = 0.01;
const MAX_SOLVER_DAILY_GRAMS = 10_000;
const MAX_SOLVER_COEF = 1e7;
const SOLVER_TIME_LIMIT_SEC = 5;

function sanitizeBounded(
  value: number,
  fallback: number,
  min: number,
  max: number
): number {
  if (!Number.isFinite(value)) return fallback;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function sanitizeTargets(
  t: DemographicProfile['daily_targets_effective']
): DemographicProfile['daily_targets_effective'] {
  const kcalMin = sanitizeBounded(t.kcal_min, 1800, 500, 6000);
  const kcalMax = Math.max(
    kcalMin,
    sanitizeBounded(t.kcal_max, Math.max(kcalMin, 2300), kcalMin, 8000)
  );
  return {
    kcal_min: kcalMin,
    kcal_max: kcalMax,
    digestible_protein_g: sanitizeBounded(t.digestible_protein_g, 45, 0, 400),
    min_total_fat_g: sanitizeBounded(t.min_total_fat_g, 35, 0, 300),
    min_splittable_fat_g: sanitizeBounded(t.min_splittable_fat_g, 15, 0, 150),
    fiber_g: sanitizeBounded(t.fiber_g, 25, 0, 150),
    max_sodium_mg: sanitizeBounded(t.max_sodium_mg, 2300, 100, 20_000),
    absorbed_iron_mg: sanitizeBounded(t.absorbed_iron_mg, 1.4, 0, 50),
    absorbed_zinc_mg: sanitizeBounded(t.absorbed_zinc_mg, 3.0, 0, 50),
    absorbed_calcium_mg: sanitizeBounded(t.absorbed_calcium_mg, 300, 0, 3000),
    vitamin_a_rae_mcg: sanitizeBounded(t.vitamin_a_rae_mcg, 600, 0, 5000),
    max_retinol_mcg: sanitizeBounded(t.max_retinol_mcg, 3000, 100, 10_000),
    effective_vitamin_c_mg: sanitizeBounded(
      t.effective_vitamin_c_mg,
      45,
      0,
      2000
    ),
    vitamin_b12_mcg: sanitizeBounded(t.vitamin_b12_mcg, 2.4, 0, 100),
  };
}

interface NativeAssetBridge {
  readAssetBase64?: (relativePath: string) => string;
  readAssetBase64Async?: (relativePath: string) => Promise<string>;
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const clean = base64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function readWasmBytesViaNativeBridge(
  assetRelativePath: string
): Promise<Uint8Array | null> {
  const bridge = (
    window as unknown as { ColdStartBridge?: NativeAssetBridge }
  ).ColdStartBridge;
  if (!bridge) return null;

  if (typeof bridge.readAssetBase64Async === 'function') {
    const b64 = await bridge.readAssetBase64Async(assetRelativePath);
    if (b64 && b64.length > 0) {
      return decodeBase64ToBytes(b64);
    }
  }
  if (typeof bridge.readAssetBase64 === 'function') {
    const b64 = bridge.readAssetBase64(assetRelativePath);
    if (b64 && b64.length > 0) {
      return decodeBase64ToBytes(b64);
    }
  }
  return null;
}

/**
 * Lazily initialize and memoize the HiGHS WASM solver instance.
 * Resets cached promise on failure so subsequent attempts can recover.
 * Works on HTTPS/GitHub Pages and Capacitor https://localhost
 * (relative ./modules/nutro/highs/highs.wasm), legacy file:// WebViews,
 * and Node/Vitest.
 */
export async function getHighsSolver(): Promise<Highs> {
  if (!highsPromise) {
    highsPromise = (async () => {
      try {
        if (typeof window !== 'undefined') {
          const isFileProtocol = window.location.protocol === 'file:';
          if (isFileProtocol) {
            const wasmBinary = await readWasmBytesViaNativeBridge(
              'www/modules/nutro/highs/highs.wasm'
            );
            if (wasmBinary) {
              return await loadHighs({
                wasmBinary,
              } as Parameters<typeof loadHighs>[0]);
            }
          }

          const baseHref =
            (typeof document !== 'undefined' && document.baseURI) ||
            window.location.href;
          return await loadHighs({
            locateFile: (file: string) =>
              new URL(`./modules/nutro/highs/${file}`, baseHref).href,
          });
        }
        return await loadHighs();
      } catch (err) {
        highsPromise = null;
        throw err;
      }
    })();
  }
  return highsPromise;
}

interface CandidateVar {
  varName: string;
  food: FoodItem;
  price: ResolvedPrice;
  per100g: EffectiveNutrientsPer100g;
  /** Grams of edible food per 1.0 unit of the LP variable */
  gramsPerVarUnit: number;
  isInteger: boolean;
  lowerBound: number;
  upperBound: number;
}

function fmtCoef(n: number): string {
  if (!Number.isFinite(n) || Math.abs(n) < 1e-10) return '0';
  const clamped = Math.max(-MAX_SOLVER_COEF, Math.min(MAX_SOLVER_COEF, n));
  return Number(clamped.toFixed(8)).toString();
}

function buildLinearExpr(terms: Array<[number, string]>): string {
  const parts: string[] = [];
  for (const [coef, name] of terms) {
    if (!Number.isFinite(coef) || Math.abs(coef) < 1e-9) continue;
    const clamped = Math.max(-MAX_SOLVER_COEF, Math.min(MAX_SOLVER_COEF, coef));
    const absStr = fmtCoef(Math.abs(clamped));
    if (parts.length === 0) {
      parts.push(clamped < 0 ? `- ${absStr} ${name}` : `${absStr} ${name}`);
    } else {
      parts.push(clamped < 0 ? `- ${absStr} ${name}` : `+ ${absStr} ${name}`);
    }
  }
  return parts.length > 0 ? parts.join(' ') : '0';
}

interface BuiltModel {
  lpText: string;
  candidates: CandidateVar[];
}

/**
 * Practical daily minimum gram floors when a food is selected in Realistic SL Plate mode.
 * Prevents uncookable LP basis micro-slivers (e.g. 2g dry kadala, 3g dry string-hopper flour).
 */
export function getPracticalMinDailyGrams(food: FoodItem): number {
  if (food.unit_step_g && food.unit_step_g > 0) {
    return food.unit_step_g;
  }
  if (food.is_supplement || food.category === 'condiment_acid') {
    return 0;
  }

  let floor = 15;
  switch (food.category) {
    case 'grain_staple':
      floor = food.id === 'bread_wholemeal' ? 30 : 20;
      break;
    case 'pulse_legume':
      floor = 20;
      break;
    case 'vegetable':
      floor = 20;
      break;
    case 'leafy_green':
      floor = food.id === 'curry_leaves_karapincha' ? 10 : 20;
      break;
    case 'fruit':
      floor = 15;
      break;
    case 'fish_seafood':
      floor = food.id === 'maldive_fish_umbalakada' ? 5 : 15;
      break;
    case 'meat_poultry':
      floor = food.id === 'chicken_liver' ? 15 : 25;
      break;
    case 'packaged_protein':
      floor = 20;
      break;
    case 'dairy':
      floor = food.id === 'milk_powder_highland' ? 15 : 50;
      break;
    case 'nut_seed':
      floor = 10;
      break;
    case 'fat_coconut':
      if (food.id === 'coconut_oil' || food.id === 'vegetable_oil_sunflower') {
        floor = 5;
      } else if (food.id === 'coconut_milk_powder') {
        floor = 10;
      } else if (food.id === 'pol_kiri_fresh') {
        floor = 30;
      } else {
        floor = 15;
      }
      break;
    default:
      floor = 10;
  }

  return Math.min(floor, food.max_daily_g);
}

interface LpCleanupOptions {
  excludedVarNames?: Set<string>;
  semiContinuousMins?: Map<string, number>;
  maxDistinctPulses?: number;
}

function buildLpProblem(
  candidates: CandidateVar[],
  profile: DemographicProfile,
  settings: OptimizerSettings,
  options: LpCleanupOptions = {}
): BuiltModel {
  const excludedVarNames = options.excludedVarNames ?? new Set<string>();
  const semiContinuousMins = options.semiContinuousMins ?? new Map<string, number>();
  const active = candidates.filter((c) => !excludedVarNames.has(c.varName));
  const t = sanitizeTargets(profile.daily_targets_effective);

  // Goal-programming slack penalties (LKR per unit of shortfall/excess).
  // Scaled so a 100% shortfall on any critical target costs 120,000 LKR (strictly worse than real food).
  const penaltyFor = (target: number, weight = 120000): number =>
    Number((weight / Math.max(target, 0.5)).toFixed(4));

  const slacks: Array<{ name: string; penalty: number }> = [
    { name: 'sl_kcal_min', penalty: penaltyFor(t.kcal_min, 150000) },
    { name: 'sl_kcal_max', penalty: penaltyFor(t.kcal_max, 150000) },
    { name: 'sl_prot_min', penalty: penaltyFor(t.digestible_protein_g, 130000) },
    { name: 'sl_fat_min', penalty: penaltyFor(t.min_total_fat_g, 110000) },
    { name: 'sl_splitfat_min', penalty: penaltyFor(t.min_splittable_fat_g, 95000) },
    { name: 'sl_fiber_min', penalty: penaltyFor(t.fiber_g, 100000) },
    { name: 'sl_sodium_max', penalty: penaltyFor(t.max_sodium_mg, 110000) },
    { name: 'sl_iron_min', penalty: penaltyFor(t.absorbed_iron_mg, 140000) },
    { name: 'sl_zinc_min', penalty: penaltyFor(t.absorbed_zinc_mg, 125000) },
    { name: 'sl_ca_min', penalty: penaltyFor(t.absorbed_calcium_mg, 125000) },
    { name: 'sl_vita_min', penalty: penaltyFor(t.vitamin_a_rae_mcg, 120000) },
    { name: 'sl_retinol_max', penalty: penaltyFor(t.max_retinol_mcg, 200000) },
    { name: 'sl_vitc_min', penalty: penaltyFor(t.effective_vitamin_c_mg, 120000) },
    { name: 'sl_b12_min', penalty: penaltyFor(t.vitamin_b12_mcg, 140000) },
  ];

  if (settings.plateMode === 'realistic') {
    slacks.push(
      { name: 'sl_plate_grain', penalty: penaltyFor(150, 40000) },
      { name: 'sl_plate_pulse', penalty: penaltyFor(30, 40000) },
      { name: 'sl_plate_veg', penalty: penaltyFor(100, 40000) }
    );
  }

  // Objective: minimize total food LKR cost + Goal-Programming slack penalties
  const objTerms: Array<[number, string]> = [];
  for (const c of active) {
    const costPerUnit = (c.gramsPerVarUnit / 100) * c.price.lkr_per_100g_edible;
    objTerms.push([costPerUnit, c.varName]);
  }
  for (const sl of slacks) {
    objTerms.push([sl.penalty, sl.name]);
  }

  const constraints: string[] = [];

  const nutrientTerms = (
    extractor: (p: EffectiveNutrientsPer100g, c: CandidateVar) => number
  ): Array<[number, string]> =>
    active.map((c) => [
      extractor(c.per100g, c) * (c.gramsPerVarUnit / 100),
      c.varName,
    ]);

  // 1. Calories min & max
  constraints.push(
    ` kcal_min: ${buildLinearExpr([...nutrientTerms((p) => p.kcal), [1, 'sl_kcal_min']])} >= ${t.kcal_min}`
  );
  constraints.push(
    ` kcal_max: ${buildLinearExpr([...nutrientTerms((p) => p.kcal), [-1, 'sl_kcal_max']])} <= ${t.kcal_max}`
  );

  // 2. Digestible protein (PDCAAS)
  constraints.push(
    ` prot_min: ${buildLinearExpr([...nutrientTerms((p) => p.digestible_protein_g), [1, 'sl_prot_min']])} >= ${t.digestible_protein_g}`
  );

  // 3. Total fat & splittable cooking fat (>= 15g/day for carotenoid meal pairing)
  constraints.push(
    ` fat_min: ${buildLinearExpr([...nutrientTerms((p) => p.fat_g), [1, 'sl_fat_min']])} >= ${t.min_total_fat_g}`
  );
  constraints.push(
    ` splitfat_min: ${buildLinearExpr([...nutrientTerms((p) => p.splittable_fat_g), [1, 'sl_splitfat_min']])} >= ${t.min_splittable_fat_g}`
  );

  // 4. Dietary fiber (>= 25g) and Sodium UL (<= 2300mg)
  constraints.push(
    ` fiber_min: ${buildLinearExpr([...nutrientTerms((p) => p.fiber_g), [1, 'sl_fiber_min']])} >= ${t.fiber_g}`
  );
  constraints.push(
    ` sodium_max: ${buildLinearExpr([...nutrientTerms((p) => p.sodium_mg), [-1, 'sl_sodium_max']])} <= ${t.max_sodium_mg}`
  );

  // 5. Bioavailable Iron + Linearized Vitamin C synergy bonus variable (iron_vitc_bonus)
  constraints.push(
    ` iron_min: ${buildLinearExpr([
      ...nutrientTerms((p) => p.absorbed_iron_base_mg),
      [1, 'iron_vitc_bonus'],
      [1, 'sl_iron_min'],
    ])} >= ${t.absorbed_iron_mg}`
  );
  constraints.push(
    ` vitc_bonus_iron_cap: ${buildLinearExpr([
      [1, 'iron_vitc_bonus'],
      ...nutrientTerms(
        (p) => -VIT_C_IRON_MAX_BONUS_RATIO * p.vit_c_eligible_non_heme_iron_mg
      ),
    ])} <= 0`
  );
  constraints.push(
    ` vitc_bonus_c_cap: ${buildLinearExpr([
      [1, 'iron_vitc_bonus'],
      ...nutrientTerms(
        (p) => -VIT_C_IRON_MG_PER_MG_VIT_C * p.enhancer_vit_c_mg
      ),
    ])} <= 0`
  );

  // 6. Bioavailable Zinc
  constraints.push(
    ` zinc_min: ${buildLinearExpr([...nutrientTerms((p) => p.absorbed_zinc_mg), [1, 'sl_zinc_min']])} >= ${t.absorbed_zinc_mg}`
  );

  // 7. Bioavailable Calcium
  constraints.push(
    ` ca_min: ${buildLinearExpr([...nutrientTerms((p) => p.absorbed_calcium_mg), [1, 'sl_ca_min']])} >= ${t.absorbed_calcium_mg}`
  );

  // 8. Vitamin A (12:1 beta-carotene RAE) & Preformed Retinol UL (<= 3000 mcg)
  constraints.push(
    ` vita_min: ${buildLinearExpr([...nutrientTerms((p) => p.effective_vit_a_rae_mcg), [1, 'sl_vita_min']])} >= ${t.vitamin_a_rae_mcg}`
  );
  constraints.push(
    ` retinol_max: ${buildLinearExpr([...nutrientTerms((p) => p.retinol_mcg), [-1, 'sl_retinol_max']])} <= ${t.max_retinol_mcg}`
  );

  // 9. Effective Vitamin C (post-cooking retention)
  constraints.push(
    ` vitc_min: ${buildLinearExpr([...nutrientTerms((p) => p.effective_vit_c_mg), [1, 'sl_vitc_min']])} >= ${t.effective_vitamin_c_mg}`
  );

  // 10. Effective Vitamin B12
  constraints.push(
    ` b12_min: ${buildLinearExpr([...nutrientTerms((p) => p.effective_b12_mcg), [1, 'sl_b12_min']])} >= ${t.vitamin_b12_mcg}`
  );

  // 11. Realistic Sri Lankan Plate culinary guardrails
  if (settings.plateMode === 'realistic') {
    const grainTerms: Array<[number, string]> = active
      .filter((c) => c.food.category === 'grain_staple')
      .map((c) => [c.gramsPerVarUnit, c.varName]);
    const pulseTerms: Array<[number, string]> = active
      .filter((c) => c.food.category === 'pulse_legume')
      .map((c) => [c.gramsPerVarUnit, c.varName]);
    const vegGreenTerms: Array<[number, string]> = active
      .filter(
        (c) =>
          c.food.category === 'vegetable' || c.food.category === 'leafy_green'
      )
      .map((c) => [c.gramsPerVarUnit, c.varName]);

    constraints.push(
      ` plate_grain_min: ${buildLinearExpr([...grainTerms, [1, 'sl_plate_grain']])} >= 150`
    );
    constraints.push(
      ` plate_pulse_min: ${buildLinearExpr([...pulseTerms, [1, 'sl_plate_pulse']])} >= 30`
    );
    constraints.push(
      ` plate_veg_min: ${buildLinearExpr([...vegGreenTerms, [1, 'sl_plate_veg']])} >= 100`
    );
  }

  // Variable bounds & optional semi-continuous / pulse-cardinality binary guards
  const bounds: string[] = [];
  const binaries: string[] = [];
  const binaryVarForCandidate = new Map<string, string>();

  const ensureBinaryIndicator = (c: CandidateVar, minUnits: number): string => {
    const existing = binaryVarForCandidate.get(c.varName);
    if (existing) return existing;
    const binName = `y_${c.varName}`;
    binaryVarForCandidate.set(c.varName, binName);
    binaries.push(binName);
    bounds.push(` 0 <= ${binName} <= 1`);
    // Upper bound link: x_i - U_i * y_i <= 0
    constraints.push(
      ` sc_ub_${c.varName}: ${buildLinearExpr([
        [1, c.varName],
        [-c.upperBound, binName],
      ])} <= 0`
    );
    if (minUnits > 0) {
      // Lower bound link: x_i - L_i * y_i >= 0
      constraints.push(
        ` sc_lb_${c.varName}: ${buildLinearExpr([
          [1, c.varName],
          [-minUnits, binName],
        ])} >= 0`
      );
    }
    return binName;
  };

  for (const c of active) {
    bounds.push(` ${fmtCoef(c.lowerBound)} <= ${c.varName} <= ${fmtCoef(c.upperBound)}`);
    const minUnits = semiContinuousMins.get(c.varName);
    if (minUnits !== undefined && minUnits > 0 && minUnits <= c.upperBound) {
      ensureBinaryIndicator(c, minUnits);
    }
  }

  if (options.maxDistinctPulses !== undefined && options.maxDistinctPulses > 0) {
    const pulseCandidates = active.filter((c) => c.food.category === 'pulse_legume');
    if (pulseCandidates.length > options.maxDistinctPulses) {
      const pulseBinTerms: Array<[number, string]> = pulseCandidates.map((c) => {
        const minG = getPracticalMinDailyGrams(c.food);
        const minUnits = minG / c.gramsPerVarUnit;
        const binName = ensureBinaryIndicator(c, minUnits);
        return [1, binName];
      });
      constraints.push(
        ` max_distinct_pulses: ${buildLinearExpr(pulseBinTerms)} <= ${options.maxDistinctPulses}`
      );
    }
  }

  bounds.push(` 0 <= iron_vitc_bonus <= 5`);
  for (const sl of slacks) {
    bounds.push(` ${sl.name} >= 0`);
  }

  const generals = active.filter((c) => c.isInteger).map((c) => c.varName);

  const lines = [
    'Minimize',
    ` obj: ${buildLinearExpr(objTerms)}`,
    'Subject To',
    ...constraints,
    'Bounds',
    ...bounds,
  ];

  if (generals.length > 0) {
    lines.push('Generals', ` ${generals.join(' ')}`);
  }
  if (binaries.length > 0) {
    lines.push('Binaries', ` ${binaries.join(' ')}`);
  }
  lines.push('End');

  return {
    lpText: lines.join('\n'),
    candidates: active,
  };
}

function createEmptyErrorResult(
  errorMessage: string,
  solveTimeMs: number
): DailyOptimizationResult {
  return {
    status: 'error',
    errorMessage,
    solveTimeMs,
    totalCostLkr: 0,
    items: [],
    ironVitCBonusMg: 0,
    totals: {
      kcal: 0,
      carbs_g: 0,
      fat_g: 0,
      saturated_fat_g: 0,
      splittable_fat_g: 0,
      fiber_g: 0,
      sodium_mg: 0,
      raw_protein_g: 0,
      digestible_protein_g: 0,
      raw_iron_mg: 0,
      absorbed_iron_base_mg: 0,
      absorbed_iron_total_mg: 0,
      raw_zinc_mg: 0,
      absorbed_zinc_mg: 0,
      raw_calcium_mg: 0,
      absorbed_calcium_mg: 0,
      retinol_mcg: 0,
      beta_carotene_mcg: 0,
      raw_vit_a_rae_mcg: 0,
      effective_vit_a_rae_mcg: 0,
      raw_vit_c_mg: 0,
      effective_vit_c_mg: 0,
      raw_b12_mcg: 0,
      effective_b12_mcg: 0,
    },
    deficits: [],
    usedB12Supplement: false,
  };
}

function evaluateSolution(
  highs: Highs,
  built: BuiltModel,
  profile: DemographicProfile,
  settings: OptimizerSettings,
  solveTimeMs: number
): DailyOptimizationResult {
  let sol: ReturnType<Highs['solve']>;
  try {
    sol = highs.solve(built.lpText, {
      output_flag: false,
      mip_rel_gap: 0.0005,
      time_limit: SOLVER_TIME_LIMIT_SEC,
    });
  } catch (err) {
    return createEmptyErrorResult(
      err instanceof Error ? err.message : 'HiGHS WASM solve threw an error',
      solveTimeMs
    );
  }

  if (sol.Status !== 'Optimal') {
    return createEmptyErrorResult(
      `HiGHS returned status: ${sol.Status}`,
      solveTimeMs
    );
  }

  const cols = sol.Columns;
  const items: BasketItem[] = [];

  const totals = {
    kcal: 0,
    carbs_g: 0,
    fat_g: 0,
    saturated_fat_g: 0,
    splittable_fat_g: 0,
    fiber_g: 0,
    sodium_mg: 0,
    raw_protein_g: 0,
    digestible_protein_g: 0,
    raw_iron_mg: 0,
    absorbed_iron_base_mg: 0,
    absorbed_iron_total_mg: 0,
    raw_zinc_mg: 0,
    absorbed_zinc_mg: 0,
    raw_calcium_mg: 0,
    absorbed_calcium_mg: 0,
    retinol_mcg: 0,
    beta_carotene_mcg: 0,
    raw_vit_a_rae_mcg: 0,
    effective_vit_a_rae_mcg: 0,
    raw_vit_c_mg: 0,
    effective_vit_c_mg: 0,
    raw_b12_mcg: 0,
    effective_b12_mcg: 0,
  };

  let totalCostLkr = 0;
  let totalEligibleNonHemeFe = 0;
  let totalEnhancerVitC = 0;
  let usedB12Supplement = false;

  for (const c of built.candidates) {
    const colVal = cols[c.varName]?.Primal ?? 0;
    const val = c.isInteger ? Math.round(colVal) : colVal;
    const grams = val * c.gramsPerVarUnit;

    // Ignore floating-point solver noise (< 0.1g, except supplements where 1g = 1 tablet)
    if (grams < 0.1) continue;

    const factor = grams / 100;
    const p = c.per100g;
    const raw = c.food.raw_per_100g;
    const costLkr = factor * c.price.lkr_per_100g_edible;

    if (c.food.is_supplement) {
      usedB12Supplement = true;
    }

    const rawTotals = {
      kcal: raw.kcal * factor,
      protein_g: raw.protein_g * factor,
      carbs_g: raw.carbs_g * factor,
      fat_g: raw.fat_g * factor,
      saturated_fat_g: raw.saturated_fat_g * factor,
      fiber_g: raw.fiber_g * factor,
      sodium_mg: raw.sodium_mg * factor,
      iron_mg: raw.iron_mg * factor,
      zinc_mg: raw.zinc_mg * factor,
      calcium_mg: raw.calcium_mg * factor,
      retinol_mcg: raw.retinol_mcg * factor,
      beta_carotene_mcg: raw.beta_carotene_mcg * factor,
      vit_a_rae_mcg: p.raw_vit_a_rae_mcg * factor,
      vit_c_mg: raw.vitamin_c_mg * factor,
      b12_mcg: raw.vitamin_b12_mcg * factor,
    };

    const effectiveTotals = {
      kcal: p.kcal * factor,
      digestible_protein_g: p.digestible_protein_g * factor,
      fat_g: p.fat_g * factor,
      splittable_fat_g: p.splittable_fat_g * factor,
      fiber_g: p.fiber_g * factor,
      sodium_mg: p.sodium_mg * factor,
      absorbed_iron_base_mg: p.absorbed_iron_base_mg * factor,
      absorbed_zinc_mg: p.absorbed_zinc_mg * factor,
      absorbed_calcium_mg: p.absorbed_calcium_mg * factor,
      retinol_mcg: p.retinol_mcg * factor,
      vit_a_rae_mcg: p.effective_vit_a_rae_mcg * factor,
      effective_vit_c_mg: p.effective_vit_c_mg * factor,
      enhancer_vit_c_mg: p.enhancer_vit_c_mg * factor,
      effective_b12_mcg: p.effective_b12_mcg * factor,
    };

    totalCostLkr += costLkr;
    totalEligibleNonHemeFe += p.vit_c_eligible_non_heme_iron_mg * factor;
    totalEnhancerVitC += p.enhancer_vit_c_mg * factor;

    totals.kcal += rawTotals.kcal;
    totals.carbs_g += rawTotals.carbs_g;
    totals.fat_g += rawTotals.fat_g;
    totals.saturated_fat_g += rawTotals.saturated_fat_g;
    totals.splittable_fat_g += effectiveTotals.splittable_fat_g;
    totals.fiber_g += rawTotals.fiber_g;
    totals.sodium_mg += rawTotals.sodium_mg;
    totals.raw_protein_g += rawTotals.protein_g;
    totals.digestible_protein_g += effectiveTotals.digestible_protein_g;
    totals.raw_iron_mg += rawTotals.iron_mg;
    totals.absorbed_iron_base_mg += effectiveTotals.absorbed_iron_base_mg;
    totals.raw_zinc_mg += rawTotals.zinc_mg;
    totals.absorbed_zinc_mg += effectiveTotals.absorbed_zinc_mg;
    totals.raw_calcium_mg += rawTotals.calcium_mg;
    totals.absorbed_calcium_mg += effectiveTotals.absorbed_calcium_mg;
    totals.retinol_mcg += rawTotals.retinol_mcg;
    totals.beta_carotene_mcg += rawTotals.beta_carotene_mcg;
    totals.raw_vit_a_rae_mcg += rawTotals.vit_a_rae_mcg;
    totals.effective_vit_a_rae_mcg += effectiveTotals.vit_a_rae_mcg;
    totals.raw_vit_c_mg += rawTotals.vit_c_mg;
    totals.effective_vit_c_mg += effectiveTotals.effective_vit_c_mg;
    totals.raw_b12_mcg += rawTotals.b12_mcg;
    totals.effective_b12_mcg += effectiveTotals.effective_b12_mcg;

    items.push({
      food: c.food,
      grams: Number(grams.toFixed(1)),
      discreteUnits: c.isInteger ? val : undefined,
      costLkr: Number(costLkr.toFixed(2)),
      resolvedPrice: c.price,
      per100g: p,
      rawTotals,
      effectiveTotals,
    });
  }

  // Compute exact linearized Vitamin C -> Iron synergy bonus achieved
  const maxAchievableBonus = Math.min(
    VIT_C_IRON_MAX_BONUS_RATIO * totalEligibleNonHemeFe,
    VIT_C_IRON_MG_PER_MG_VIT_C * totalEnhancerVitC
  );
  const solverBonus = cols['iron_vitc_bonus']?.Primal ?? 0;
  // Use actual full physiological synergy realized by the selected basket (at least solverBonus)
  const ironVitCBonusMg = Math.max(0, Math.min(maxAchievableBonus, Math.max(solverBonus, maxAchievableBonus)));
  totals.absorbed_iron_total_mg = totals.absorbed_iron_base_mg + ironVitCBonusMg;

  // Detect any nutrient shortfalls / UL breaches (Goal Programming reporting)
  const deficits: NutrientDeficit[] = [];
  const t = sanitizeTargets(profile.daily_targets_effective);
  const eps = 0.02;

  const checkMin = (
    key: string,
    label: string,
    actual: number,
    target: number,
    unit: string,
    explanation: string
  ) => {
    if (actual + target * 0.005 + eps < target) {
      deficits.push({
        nutrientKey: key,
        label,
        target,
        actual: Number(actual.toFixed(2)),
        unit,
        direction: 'below_min',
        explanation,
      });
    }
  };

  const checkMax = (
    key: string,
    label: string,
    actual: number,
    target: number,
    unit: string,
    explanation: string
  ) => {
    if (actual > target * 1.005 + eps) {
      deficits.push({
        nutrientKey: key,
        label,
        target,
        actual: Number(actual.toFixed(2)),
        unit,
        direction: 'above_max',
        explanation,
      });
    }
  };

  checkMin('kcal', 'Calories', totals.kcal, t.kcal_min, 'kcal', 'Calorie minimum could not be reached within food caps.');
  checkMax('kcal', 'Calories', totals.kcal, t.kcal_max, 'kcal', 'Calorie ceiling exceeded to satisfy micronutrient floors.');
  checkMin('digestible_protein_g', 'Digestible Protein', totals.digestible_protein_g, t.digestible_protein_g, 'g', 'PDCAAS-adjusted protein fell short under current diet caps.');
  checkMin('min_total_fat_g', 'Total Fat', totals.fat_g, t.min_total_fat_g, 'g', 'Total dietary fat fell below target.');
  checkMin('min_splittable_fat_g', 'Splittable Cooking Fat', totals.splittable_fat_g, t.min_splittable_fat_g, 'g', 'Insufficient movable fat (pol/pol kiri/oil) for carotenoid absorption.');
  checkMin('fiber_g', 'Dietary Fiber', totals.fiber_g, t.fiber_g, 'g', 'Dietary fiber fell below 25 g minimum.');
  checkMax('max_sodium_mg', 'Sodium', totals.sodium_mg, t.max_sodium_mg, 'mg', 'Sodium exceeded 2,300 mg upper limit.');
  checkMin(
    'absorbed_iron_mg',
    'Absorbed Iron',
    totals.absorbed_iron_total_mg,
    t.absorbed_iron_mg,
    'mg',
    settings.teaCoffeeWithMeals
      ? 'Tea/coffee tannins cut non-heme iron absorption by 45% (0.55×). Try soaking pulses or separating tea from meals.'
      : 'Bioavailable iron fell below target under current food caps.'
  );
  checkMin('absorbed_zinc_mg', 'Absorbed Zinc', totals.absorbed_zinc_mg, t.absorbed_zinc_mg, 'mg', 'Bioavailable zinc fell short; soaking pulses improves phytate-bound zinc.');
  checkMin('absorbed_calcium_mg', 'Absorbed Calcium', totals.absorbed_calcium_mg, t.absorbed_calcium_mg, 'mg', 'Bioavailable calcium fell short under current diet filter.');
  checkMin('vitamin_a_rae_mcg', 'Vitamin A (RAE)', totals.effective_vit_a_rae_mcg, t.vitamin_a_rae_mcg, 'mcg', 'Vitamin A RAE (12:1 beta-carotene) fell below target.');
  checkMax('max_retinol_mcg', 'Preformed Retinol UL', totals.retinol_mcg, t.max_retinol_mcg, 'mcg', 'Preformed retinol exceeded 3,000 mcg safety upper limit.');
  checkMin('effective_vitamin_c_mg', 'Effective Vitamin C', totals.effective_vit_c_mg, t.effective_vitamin_c_mg, 'mg', 'Post-cooking Vitamin C fell below 45 mg; try raw greens sambola or fresh fruit.');
  checkMin(
    'vitamin_b12_mcg',
    'Vitamin B12',
    totals.effective_b12_mcg,
    t.vitamin_b12_mcg,
    'mcg',
    'Whole plant foods lack active B12; keep the B12 tablet or enable dairy.'
  );

  // Sort items nicely by daily cost descending
  items.sort((a, b) => b.costLkr - a.costLkr);

  return {
    status: deficits.length === 0 ? 'optimal' : 'optimal_with_deficits',
    solveTimeMs,
    totalCostLkr: Number(totalCostLkr.toFixed(2)),
    items,
    ironVitCBonusMg: Number(ironVitCBonusMg.toFixed(3)),
    totals,
    deficits,
    usedB12Supplement,
  };
}

/**
 * Run the daily bioavailability-aware budget LP/MILP optimization via HiGHS WASM.
 */
export async function optimizeDailyMeals(
  foods: FoodItem[],
  prices: Record<string, ResolvedPrice>,
  profile: DemographicProfile,
  settings: OptimizerSettings
): Promise<DailyOptimizationResult> {
  const start = performance.now();
  const highs = await getHighsSolver();

  const allowedFoods = foods.filter((f) => isFoodAllowedForSettings(f, settings));
  const candidates: CandidateVar[] = [];

  for (let idx = 0; idx < allowedFoods.length; idx++) {
    const food = allowedFoods[idx];
    const rawPrice = prices[food.id];
    if (!rawPrice) continue;

    const safePer100gPrice = sanitizeBounded(
      rawPrice.lkr_per_100g_edible,
      NaN,
      MIN_SOLVER_PRICE_LKR,
      MAX_SOLVER_PRICE_LKR
    );
    if (!Number.isFinite(safePer100gPrice)) continue;

    const safeMaxDailyG = sanitizeBounded(
      food.max_daily_g,
      0,
      0,
      MAX_SOLVER_DAILY_GRAMS
    );
    if (safeMaxDailyG <= 0) continue;

    const safeMinDailyG = sanitizeBounded(
      food.min_daily_g,
      0,
      0,
      safeMaxDailyG
    );

    const price: ResolvedPrice =
      safePer100gPrice === rawPrice.lkr_per_100g_edible
        ? rawPrice
        : { ...rawPrice, lkr_per_100g_edible: safePer100gPrice };
    const per100g = computeEffectivePer100g(food, settings);

    if (
      food.unit_step_g &&
      Number.isFinite(food.unit_step_g) &&
      food.unit_step_g > 0 &&
      food.unit_step_g <= safeMaxDailyG
    ) {
      const stepG = food.unit_step_g;
      const upperBound = Math.floor(safeMaxDailyG / stepG);
      const lowerBound = Math.min(upperBound, Math.ceil(safeMinDailyG / stepG));
      candidates.push({
        varName: `u_${idx}`,
        food,
        price,
        per100g,
        gramsPerVarUnit: stepG,
        isInteger: true,
        lowerBound,
        upperBound,
      });
    } else {
      candidates.push({
        varName: `f_${idx}`,
        food,
        price,
        per100g,
        gramsPerVarUnit: 100,
        isInteger: false,
        lowerBound: safeMinDailyG / 100,
        upperBound: safeMaxDailyG / 100,
      });
    }
  }

  if (candidates.length === 0) {
    return createEmptyErrorResult(
      'No valid foods with finite positive prices available for optimization.',
      performance.now() - start
    );
  }

  // Pass 1: Solve full LP/MILP
  const pass1Built = buildLpProblem(candidates, profile, settings);
  let bestResult = evaluateSolution(
    highs,
    pass1Built,
    profile,
    settings,
    performance.now() - start
  );

  // Iterative lazy semi-continuous cleanup (Realistic SL Plate mode):
  // Enforces practical cookable portion floors (e.g. >= 20g dry grains/pulses/veg) and caps
  // distinct pulses to <= 2 without breaking any nutritional constraints.
  if (settings.plateMode === 'realistic' && bestResult.status !== 'error') {
    const candidateByFoodId = new Map(candidates.map((c) => [c.food.id, c]));
    const semiContinuousMins = new Map<string, number>();
    let enforcePulseCap = false;

    for (let iter = 0; iter < 5; iter++) {
      let addedConstraint = false;

      for (const item of bestResult.items) {
        const minG = getPracticalMinDailyGrams(item.food);
        if (minG > 0 && item.grams + 0.05 < minG) {
          const cand = candidateByFoodId.get(item.food.id);
          if (cand && !semiContinuousMins.has(cand.varName)) {
            semiContinuousMins.set(cand.varName, minG / cand.gramsPerVarUnit);
            addedConstraint = true;
          }
        }
      }

      const distinctPulses = bestResult.items.filter(
        (item) => item.food.category === 'pulse_legume'
      ).length;
      if (distinctPulses > 2 && !enforcePulseCap) {
        enforcePulseCap = true;
        addedConstraint = true;
      }

      if (!addedConstraint) break;

      const cleanedBuilt = buildLpProblem(candidates, profile, settings, {
        semiContinuousMins,
        maxDistinctPulses: enforcePulseCap ? 2 : undefined,
      });
      const cleanedResult = evaluateSolution(
        highs,
        cleanedBuilt,
        profile,
        settings,
        performance.now() - start
      );

      if (
        cleanedResult.status !== 'error' &&
        cleanedResult.deficits.length <= bestResult.deficits.length &&
        cleanedResult.totalCostLkr <= pass1ResultCostCap(bestResult.totalCostLkr)
      ) {
        bestResult = cleanedResult;
      } else {
        break;
      }
    }
  }

  return bestResult;
}

function pass1ResultCostCap(currentCostLkr: number): number {
  return currentCostLkr * 1.15;
}
