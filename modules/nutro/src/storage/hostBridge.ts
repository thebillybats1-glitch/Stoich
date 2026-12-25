import type {
  DemographicProfile,
  FoodItem,
  OptimizerSettings,
  UserPriceOverride,
} from '../types/nutrition';
import { DEFAULT_SETTINGS, sanitizePresetState, type HorizonDays } from './settings';
import { sanitizePriceOverride } from './overrides';

export interface NutroSyncedSettings extends OptimizerSettings {
  horizonDays: HorizonDays;
  updatedAt: number;
}

export interface NutroCustomTargets {
  kcalMin: number | null;
  kcalMax: number | null;
  digestibleProteinG: number | null;
  maxSodiumMg: number | null;
  updatedAt: number;
}

export interface NutroCustomConstraints {
  excludedFoodIds: string[];
  foodMaxGrams: Record<string, number>;
  updatedAt: number;
}

export interface SyncedPriceOverride extends UserPriceOverride {
  updatedAt: number;
  deletedAt: number | null;
}

export interface SavedPlanItem {
  foodId: string;
  grams: number;
  costLkr: number;
}

export interface SavedMealPlan {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  settingsSnapshot: OptimizerSettings;
  horizonDays: HorizonDays;
  totalCostLkr: number;
  items: SavedPlanItem[];
  summaryTotals: {
    kcal: number;
    digestibleProteinG: number;
    absorbedIronMg: number;
    absorbedCalciumMg: number;
  };
}

export interface NutroSyncedState {
  settings: NutroSyncedSettings;
  customTargets: NutroCustomTargets;
  customConstraints: NutroCustomConstraints;
  priceOverrides: Record<string, SyncedPriceOverride>;
  savedPlans: SavedMealPlan[];
}

export interface ProtocolHabitRule {
  id: string;
  name: string;
  emoji?: string;
  color?: string;
  type?: 'yes_no' | 'measurable';
  target?: number;
  unit?: string;
}

export interface ColdStartHostBridge {
  getModuleState?: () => NutroSyncedState;
  saveModuleState?: (next: NutroSyncedState) => void;
  getNutroState: () => NutroSyncedState;
  saveNutroState: (next: NutroSyncedState) => void;
  subscribe: (listener: (next: NutroSyncedState) => void) => () => void;
  showToast?: (message: string) => void;
  upsertProtocolHabits?: (rules: ProtocolHabitRule[]) => number;
  appendToTodayLabNote?: (markdown: string) => boolean;
  openModuleWithPayload?: (
    moduleId: string,
    subRoute?: string,
    payload?: unknown
  ) => void;
  initialSubRoute?: string;
  onSubRouteChange?: (subRoute: string) => void;
}

export const MAX_SAVED_PLANS = 30;

export function createDefaultNutroSyncedState(): NutroSyncedState {
  return {
    settings: {
      ...DEFAULT_SETTINGS,
      horizonDays: 1,
      updatedAt: 0,
    },
    customTargets: {
      kcalMin: null,
      kcalMax: null,
      digestibleProteinG: null,
      maxSodiumMg: null,
      updatedAt: 0,
    },
    customConstraints: {
      excludedFoodIds: [],
      foodMaxGrams: {},
      updatedAt: 0,
    },
    priceOverrides: {},
    savedPlans: [],
  };
}

function toFiniteOrNull(val: unknown, min: number, max: number): number | null {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function toEpochMs(val: unknown, fallback = 0): number {
  return typeof val === 'number' && Number.isFinite(val) && val >= 0
    ? val
    : fallback;
}

export function sanitizeNutroSyncedState(
  raw: unknown,
  allowedFoodIds?: ReadonlySet<string>
): NutroSyncedState {
  const def = createDefaultNutroSyncedState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return def;
  }
  const obj = raw as Record<string, unknown>;

  const rawSettings =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};
  const cleanPreset = sanitizePresetState({
    settings: rawSettings,
    horizonDays: rawSettings.horizonDays,
  });

  const settings: NutroSyncedSettings = {
    ...cleanPreset.settings,
    horizonDays: cleanPreset.horizonDays,
    updatedAt: toEpochMs(rawSettings.updatedAt, 0),
  };

  const rawTargets =
    obj.customTargets && typeof obj.customTargets === 'object'
      ? (obj.customTargets as Record<string, unknown>)
      : {};
  const kcalMin = toFiniteOrNull(rawTargets.kcalMin, 1000, 4500);
  const rawKcalMax = toFiniteOrNull(rawTargets.kcalMax, 1200, 5500);
  const kcalMax =
    kcalMin !== null && rawKcalMax !== null && rawKcalMax < kcalMin
      ? kcalMin
      : rawKcalMax;

  const customTargets: NutroCustomTargets = {
    kcalMin,
    kcalMax,
    digestibleProteinG: toFiniteOrNull(rawTargets.digestibleProteinG, 20, 250),
    maxSodiumMg: toFiniteOrNull(rawTargets.maxSodiumMg, 500, 5000),
    updatedAt: toEpochMs(rawTargets.updatedAt, 0),
  };

  const rawConstraints =
    obj.customConstraints && typeof obj.customConstraints === 'object'
      ? (obj.customConstraints as Record<string, unknown>)
      : {};
  const excludedFoodIds = Array.isArray(rawConstraints.excludedFoodIds)
    ? Array.from(
        new Set(
          rawConstraints.excludedFoodIds
            .map((id) => String(id || '').trim())
            .filter(
              (id) =>
                /^[a-z0-9_]{1,64}$/.test(id) &&
                (!allowedFoodIds || allowedFoodIds.has(id))
            )
        )
      )
    : [];

  const foodMaxGrams: Record<string, number> = {};
  if (
    rawConstraints.foodMaxGrams &&
    typeof rawConstraints.foodMaxGrams === 'object' &&
    !Array.isArray(rawConstraints.foodMaxGrams)
  ) {
    for (const [k, v] of Object.entries(
      rawConstraints.foodMaxGrams as Record<string, unknown>
    )) {
      if (!/^[a-z0-9_]{1,64}$/.test(k)) continue;
      if (allowedFoodIds && !allowedFoodIds.has(k)) continue;
      const g = Number(v);
      if (Number.isFinite(g) && g >= 0 && g <= 5000) {
        foodMaxGrams[k] = Math.round(g);
      }
    }
  }

  const customConstraints: NutroCustomConstraints = {
    excludedFoodIds,
    foodMaxGrams,
    updatedAt: toEpochMs(rawConstraints.updatedAt, 0),
  };

  const priceOverrides: Record<string, SyncedPriceOverride> = {};
  if (
    obj.priceOverrides &&
    typeof obj.priceOverrides === 'object' &&
    !Array.isArray(obj.priceOverrides)
  ) {
    for (const [key, value] of Object.entries(
      obj.priceOverrides as Record<string, unknown>
    )) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const rec = value as Record<string, unknown>;
      const deletedAt =
        typeof rec.deletedAt === 'number' && Number.isFinite(rec.deletedAt)
          ? rec.deletedAt
          : null;
      const clean = sanitizePriceOverride(rec, allowedFoodIds);
      if (clean && clean.food_id === key) {
        const parsedIso = Date.parse(clean.updated_at);
        const updatedAt = toEpochMs(
          rec.updatedAt,
          deletedAt ?? (Number.isFinite(parsedIso) ? parsedIso : 0)
        );
        priceOverrides[key] = {
          ...clean,
          updatedAt,
          deletedAt,
        };
      } else if (
        deletedAt !== null &&
        /^[a-z0-9_]{1,64}$/.test(key) &&
        (!allowedFoodIds || allowedFoodIds.has(key))
      ) {
        priceOverrides[key] = {
          food_id: key,
          purchase_unit_price_lkr: 1,
          lkr_per_100g_edible: 1,
          updated_at: new Date(deletedAt).toISOString(),
          updatedAt: toEpochMs(rec.updatedAt, deletedAt),
          deletedAt,
        };
      }
    }
  }

  const savedPlans: SavedMealPlan[] = [];
  if (Array.isArray(obj.savedPlans)) {
    for (const rawPlan of obj.savedPlans.slice(0, MAX_SAVED_PLANS * 2)) {
      if (!rawPlan || typeof rawPlan !== 'object' || Array.isArray(rawPlan)) {
        continue;
      }
      const p = rawPlan as Record<string, unknown>;
      const id = String(p.id || '').trim().slice(0, 64);
      if (!id) continue;
      const createdAt = toEpochMs(p.createdAt, Date.now());
      const deletedAt =
        typeof p.deletedAt === 'number' && Number.isFinite(p.deletedAt)
          ? p.deletedAt
          : null;
      const updatedAt = toEpochMs(p.updatedAt, deletedAt ?? createdAt);
      const snap = sanitizePresetState({
        settings: p.settingsSnapshot,
        horizonDays: p.horizonDays,
      });
      const items: SavedPlanItem[] = Array.isArray(p.items)
        ? p.items
            .filter((it) => it && typeof it === 'object')
            .map((it) => {
              const rec = it as Record<string, unknown>;
              return {
                foodId: String(rec.foodId || '').trim().slice(0, 64),
                grams: Math.max(0, Number(rec.grams) || 0),
                costLkr: Math.max(0, Number(rec.costLkr) || 0),
              };
            })
            .filter((it) => it.foodId.length > 0 && it.grams > 0)
        : [];
      const rawSummary =
        p.summaryTotals && typeof p.summaryTotals === 'object'
          ? (p.summaryTotals as Record<string, unknown>)
          : {};
      savedPlans.push({
        id,
        name: String(p.name || 'Saved meal plan').trim().slice(0, 80) || 'Saved meal plan',
        createdAt,
        updatedAt,
        deletedAt,
        settingsSnapshot: snap.settings,
        horizonDays: snap.horizonDays,
        totalCostLkr: Math.max(0, Number(p.totalCostLkr) || 0),
        items,
        summaryTotals: {
          kcal: Math.max(0, Number(rawSummary.kcal) || 0),
          digestibleProteinG: Math.max(0, Number(rawSummary.digestibleProteinG) || 0),
          absorbedIronMg: Math.max(0, Number(rawSummary.absorbedIronMg) || 0),
          absorbedCalciumMg: Math.max(0, Number(rawSummary.absorbedCalciumMg) || 0),
        },
      });
    }
  }

  return {
    settings,
    customTargets,
    customConstraints,
    priceOverrides,
    savedPlans,
  };
}

export function extractActiveOverrides(
  syncedOverrides: Record<string, SyncedPriceOverride>
): Record<string, UserPriceOverride> {
  const active: Record<string, UserPriceOverride> = {};
  for (const [id, entry] of Object.entries(syncedOverrides)) {
    if (!entry.deletedAt) {
      active[id] = {
        food_id: entry.food_id,
        purchase_unit_price_lkr: entry.purchase_unit_price_lkr,
        lkr_per_100g_edible: entry.lkr_per_100g_edible,
        updated_at: entry.updated_at,
      };
    }
  }
  return active;
}

export function applyCustomTargetsToProfile(
  baseProfile: DemographicProfile,
  customTargets: NutroCustomTargets
): DemographicProfile {
  const base = baseProfile.daily_targets_effective;
  const kcalMin = customTargets.kcalMin ?? base.kcal_min;
  const kcalMax = Math.max(
    kcalMin,
    customTargets.kcalMax ?? Math.max(kcalMin, base.kcal_max)
  );
  return {
    ...baseProfile,
    daily_targets_effective: {
      ...base,
      kcal_min: kcalMin,
      kcal_max: kcalMax,
      digestible_protein_g:
        customTargets.digestibleProteinG ?? base.digestible_protein_g,
      max_sodium_mg: customTargets.maxSodiumMg ?? base.max_sodium_mg,
    },
  };
}

export function applyCustomConstraintsToFoods(
  foods: FoodItem[],
  constraints: NutroCustomConstraints
): FoodItem[] {
  const excluded = new Set(constraints.excludedFoodIds);
  const maxMap = constraints.foodMaxGrams;
  if (excluded.size === 0 && Object.keys(maxMap).length === 0) {
    return foods;
  }
  return foods
    .filter((f) => !excluded.has(f.id))
    .map((f) => {
      const cap = maxMap[f.id];
      if (cap !== undefined && cap < f.max_daily_g) {
        return {
          ...f,
          max_daily_g: cap,
          min_daily_g: Math.min(f.min_daily_g, cap),
        };
      }
      return f;
    });
}
