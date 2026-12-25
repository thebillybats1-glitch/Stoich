import type {
  DietMode,
  GreensPrepMode,
  OptimizerSettings,
  PlateMode,
  ProfileId,
  RetailerSelection,
} from '../types/nutrition';

const SETTINGS_STORAGE_KEY = 'nutro_lk_preset_state_v1';

export type HorizonDays = 1 | 7;

export interface PersistedPresetState {
  settings: OptimizerSettings;
  horizonDays: HorizonDays;
}

export const DEFAULT_SETTINGS: OptimizerSettings = {
  profileId: 'lk_male_avg',
  dietMode: 'non_veg',
  includeDairyInStrictVeg: false,
  soakedPulses: false,
  teaCoffeeWithMeals: false,
  greensPrep: 'raw_sambola',
  plateMode: 'realistic',
  retailer: 'best_mix',
};

const VALID_PROFILES = new Set<ProfileId>(['lk_male_avg', 'lk_female_avg']);
const VALID_DIETS = new Set<DietMode>(['non_veg', 'egg_veg', 'strict_veg']);
const VALID_GREENS = new Set<GreensPrepMode>(['raw_sambola', 'cooked_mallung']);
const VALID_PLATES = new Set<PlateMode>(['realistic', 'strict_cheapest']);
const VALID_RETAILERS = new Set<RetailerSelection>([
  'best_mix',
  'cargills',
  'keells',
  'arpico',
]);

export function sanitizePresetState(raw: unknown): PersistedPresetState {
  const fallback: PersistedPresetState = {
    settings: { ...DEFAULT_SETTINGS },
    horizonDays: 1,
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return fallback;
  }

  const root = raw as Record<string, unknown>;
  const rawSettings =
    root.settings &&
    typeof root.settings === 'object' &&
    !Array.isArray(root.settings)
      ? (root.settings as Record<string, unknown>)
      : root;

  const profileId =
    typeof rawSettings.profileId === 'string' &&
    VALID_PROFILES.has(rawSettings.profileId as ProfileId)
      ? (rawSettings.profileId as ProfileId)
      : DEFAULT_SETTINGS.profileId;

  const dietMode =
    typeof rawSettings.dietMode === 'string' &&
    VALID_DIETS.has(rawSettings.dietMode as DietMode)
      ? (rawSettings.dietMode as DietMode)
      : DEFAULT_SETTINGS.dietMode;

  const greensPrep =
    typeof rawSettings.greensPrep === 'string' &&
    VALID_GREENS.has(rawSettings.greensPrep as GreensPrepMode)
      ? (rawSettings.greensPrep as GreensPrepMode)
      : DEFAULT_SETTINGS.greensPrep;

  const plateMode =
    typeof rawSettings.plateMode === 'string' &&
    VALID_PLATES.has(rawSettings.plateMode as PlateMode)
      ? (rawSettings.plateMode as PlateMode)
      : DEFAULT_SETTINGS.plateMode;

  const retailer =
    typeof rawSettings.retailer === 'string' &&
    VALID_RETAILERS.has(rawSettings.retailer as RetailerSelection)
      ? (rawSettings.retailer as RetailerSelection)
      : DEFAULT_SETTINGS.retailer;

  const horizonDays: HorizonDays = root.horizonDays === 7 ? 7 : 1;

  return {
    settings: {
      profileId,
      dietMode,
      includeDairyInStrictVeg:
        typeof rawSettings.includeDairyInStrictVeg === 'boolean'
          ? rawSettings.includeDairyInStrictVeg
          : DEFAULT_SETTINGS.includeDairyInStrictVeg,
      soakedPulses:
        typeof rawSettings.soakedPulses === 'boolean'
          ? rawSettings.soakedPulses
          : DEFAULT_SETTINGS.soakedPulses,
      teaCoffeeWithMeals:
        typeof rawSettings.teaCoffeeWithMeals === 'boolean'
          ? rawSettings.teaCoffeeWithMeals
          : DEFAULT_SETTINGS.teaCoffeeWithMeals,
      greensPrep,
      plateMode,
      retailer,
    },
    horizonDays,
  };
}

export function loadSavedPresetState(): PersistedPresetState {
  try {
    if (typeof localStorage === 'undefined') {
      return { settings: { ...DEFAULT_SETTINGS }, horizonDays: 1 };
    }
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return { settings: { ...DEFAULT_SETTINGS }, horizonDays: 1 };
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizePresetState(parsed);
  } catch {
    return { settings: { ...DEFAULT_SETTINGS }, horizonDays: 1 };
  }
}

export function savePresetState(
  settings: OptimizerSettings,
  horizonDays: HorizonDays
): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const clean = sanitizePresetState({ settings, horizonDays });
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore quota or storage restriction errors
  }
}
