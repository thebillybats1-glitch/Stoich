import { useRef, useState } from 'react';
import {
  BookmarkPlus,
  ChevronDown,
  ClipboardCheck,
  RefreshCw,
  SlidersHorizontal,
  Store,
} from 'lucide-react';
import type {
  DietMode,
  FoodItem,
  GreensPrepMode,
  OptimizerSettings,
  PlateMode,
  ProfileId,
  RetailerSelection,
} from '../types/nutrition';
import type { HorizonDays } from '../storage/settings';
import type {
  NutroCustomConstraints,
  NutroCustomTargets,
} from '../storage/hostBridge';

export type { HorizonDays };

export interface ControlBarProps {
  settings: OptimizerSettings;
  horizonDays: HorizonDays;
  customTargets: NutroCustomTargets;
  customConstraints: NutroCustomConstraints;
  foods: FoodItem[];
  overrideCount: number;
  solveTimeMs: number | null;
  isSolving: boolean;
  canSavePlan: boolean;
  onChange: (next: OptimizerSettings) => void;
  onHorizonChange: (days: HorizonDays) => void;
  onCustomTargetsChange: (next: NutroCustomTargets) => void;
  onCustomConstraintsChange: (next: NutroCustomConstraints) => void;
  onOpenPola: () => void;
  onSavePlan: () => void;
  onSaveToProtocol: () => void;
  onReOptimize: () => void;
}

type IronBioPreset = 'standard' | 'soaked' | 'tea';

interface SegmentOption<T extends string | number> {
  id: T;
  label: string;
  title?: string;
}

function SegmentedTablist<T extends string | number>({
  ariaLabel,
  options,
  value,
  onSelect,
}: {
  ariaLabel: string;
  options: Array<SegmentOption<T>>;
  value: T;
  onSelect: (next: T) => void;
}) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % options.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + options.length) % options.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== -1) {
      event.preventDefault();
      onSelect(options[nextIndex].id);
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="seg-track inline-flex max-w-full flex-wrap items-center"
    >
      {options.map((opt, idx) => {
        const active = value === opt.id;
        return (
          <button
            key={String(opt.id)}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            title={opt.title}
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(opt.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`h-7 cursor-pointer rounded-full px-3 text-xs leading-4 transition-colors duration-150 whitespace-nowrap ${
              active
                ? 'seg-btn-active font-medium'
                : 'border border-transparent font-normal text-[var(--muted)] hover:text-[var(--fg)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function ControlBar({
  settings,
  horizonDays,
  customTargets,
  customConstraints,
  foods,
  overrideCount,
  solveTimeMs,
  isSolving,
  canSavePlan,
  onChange,
  onHorizonChange,
  onCustomTargetsChange,
  onCustomConstraintsChange,
  onOpenPola,
  onSavePlan,
  onSaveToProtocol,
  onReOptimize,
}: ControlBarProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);

  const update = <K extends keyof OptimizerSettings>(
    key: K,
    value: OptimizerSettings[K]
  ) => onChange({ ...settings, [key]: value });

  const activeIronPreset: IronBioPreset = settings.teaCoffeeWithMeals
    ? 'tea'
    : settings.soakedPulses
      ? 'soaked'
      : 'standard';

  const applyIronPreset = (preset: IronBioPreset) => {
    if (preset === 'standard') {
      onChange({
        ...settings,
        soakedPulses: false,
        teaCoffeeWithMeals: false,
      });
    } else if (preset === 'soaked') {
      onChange({
        ...settings,
        soakedPulses: true,
        teaCoffeeWithMeals: false,
      });
    } else {
      onChange({
        ...settings,
        soakedPulses: false,
        teaCoffeeWithMeals: true,
      });
    }
  };

  const hasCustomTargets =
    customTargets.kcalMin !== null ||
    customTargets.kcalMax !== null ||
    customTargets.digestibleProteinG !== null ||
    customTargets.maxSodiumMg !== null;

  const activeAdvancedCount =
    (settings.retailer !== 'best_mix' ? 1 : 0) +
    (settings.greensPrep !== 'raw_sambola' ? 1 : 0) +
    (settings.plateMode !== 'realistic' ? 1 : 0) +
    (settings.dietMode === 'strict_veg' && settings.includeDairyInStrictVeg
      ? 1
      : 0) +
    (hasCustomTargets ? 1 : 0) +
    (customConstraints.excludedFoodIds.length > 0 ? 1 : 0);

  const updateTargetField = (
    field: 'kcalMin' | 'kcalMax' | 'digestibleProteinG' | 'maxSodiumMg',
    raw: string
  ) => {
    const trimmed = raw.trim();
    const parsed = trimmed === '' ? null : Number(trimmed);
    if (trimmed !== '' && (!Number.isFinite(parsed) || (parsed as number) <= 0)) {
      return;
    }
    onCustomTargetsChange({
      ...customTargets,
      [field]: parsed === null ? null : Math.round(parsed),
      updatedAt: Date.now(),
    });
  };

  const toggleExcludedFood = (foodId: string) => {
    const exists = customConstraints.excludedFoodIds.includes(foodId);
    const nextExcluded = exists
      ? customConstraints.excludedFoodIds.filter((id) => id !== foodId)
      : [...customConstraints.excludedFoodIds, foodId];
    onCustomConstraintsChange({
      ...customConstraints,
      excludedFoodIds: nextExcluded,
      updatedAt: Date.now(),
    });
  };

  const quickExclusionFoods = foods.filter((f) =>
    [
      'chicken_liver',
      'sprats_dried_halmasso',
      'egg_chicken_whole',
      'soya_meat_tvp',
      'milk_powder_highland',
      'curd_buffalo',
    ].includes(f.id)
  );

  return (
    <section
      aria-label="Optimization Controls"
      className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5"
    >
      {/* Top Row: Controls + Actions */}
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          {/* 1. Profile */}
          <div className="min-w-0">
            <div
              title="SL MoH BMI 21.0"
              className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]"
            >
              Profile
            </div>
            <SegmentedTablist<ProfileId>
              ariaLabel="Demographic Profile (SL MoH BMI 21.0)"
              value={settings.profileId}
              onSelect={(id) => update('profileId', id)}
              options={[
                {
                  id: 'lk_male_avg',
                  label: 'Male',
                  title: 'SL MoH BMI 21.0 — Male (2,100–2,300 kcal · 1.4 mg Fe)',
                },
                {
                  id: 'lk_female_avg',
                  label: 'Female',
                  title: 'SL MoH BMI 21.0 — Female (1,750–1,950 kcal · 2.9 mg Fe)',
                },
              ]}
            />
          </div>

          {/* 2. Diet */}
          <div className="min-w-0">
            <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
              Diet
            </div>
            <SegmentedTablist<DietMode>
              ariaLabel="Diet Regime"
              value={settings.dietMode}
              onSelect={(id) =>
                onChange({
                  ...settings,
                  dietMode: id,
                  plateMode: id === 'non_veg' ? 'realistic' : settings.plateMode,
                })
              }
              options={[
                {
                  id: 'non_veg',
                  label: 'Realistic SL',
                  title:
                    'Realistic Sri Lankan omnivore basket (Fish · Meat · Rice & Dhal)',
                },
                {
                  id: 'strict_veg',
                  label: 'Vegetarian',
                  title: 'Plant-based vegetarian basket (with B12 support)',
                },
                {
                  id: 'egg_veg',
                  label: 'Egg-Veg',
                  title: 'Lacto-ovo vegetarian basket',
                },
              ]}
            />
          </div>

          {/* 3. Iron model */}
          <div className="min-w-0">
            <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
              Iron model
            </div>
            <SegmentedTablist<IronBioPreset>
              ariaLabel="Iron Bioavailability Model"
              value={activeIronPreset}
              onSelect={applyIronPreset}
              options={[
                {
                  id: 'standard',
                  label: 'Standard',
                  title:
                    'Baseline phytate and non-heme absorption without mealtime tea',
                },
                {
                  id: 'soaked',
                  label: 'Soaked ↑Fe',
                  title:
                    'Overnight soaked or sprouted pulses reduce phytate inhibition',
                },
                {
                  id: 'tea',
                  label: 'Tea 0.55×',
                  title:
                    'Ceylon tea or coffee polyphenols cut non-heme iron absorption to 0.55×',
                },
              ]}
            />
          </div>

          {/* 4. Horizon */}
          <div className="min-w-0">
            <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
              Horizon
            </div>
            <SegmentedTablist<HorizonDays>
              ariaLabel="Planning Horizon"
              value={horizonDays}
              onSelect={onHorizonChange}
              options={[
                { id: 1, label: 'Daily' },
                { id: 7, label: 'Weekly' },
              ]}
            />
          </div>
        </div>

        {/* 5. Right-Aligned Actions */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {solveTimeMs !== null && !isSolving && (
            <span className="hidden xl:inline-flex items-center px-2 h-8 font-mono text-xs text-[var(--subtle)] tabular-nums">
              HiGHS · {Math.round(solveTimeMs)} ms
            </span>
          )}

          <button
            type="button"
            onClick={onOpenPola}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
              overrideCount > 0
                ? 'border-[var(--bio-green-border)] bg-[var(--bio-green-soft)] text-[var(--bio-green)]'
                : 'border-[var(--line-strong)] bg-[var(--surface-soft)] text-[var(--fg)] hover:border-[var(--bio-green-border)]'
            }`}
          >
            <Store
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--muted)] shrink-0"
            />
            <span>Pola prices</span>
            {overrideCount > 0 && (
              <span className="font-mono text-[11px] tabular-nums">
                ({overrideCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setOptionsOpen((prev) => !prev)}
            aria-expanded={optionsOpen}
            aria-controls="control-bar-advanced-options"
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
              optionsOpen || activeAdvancedCount > 0
                ? 'border-[var(--bio-green-border)] bg-[var(--surface-soft)] text-[var(--fg)]'
                : 'border-[var(--line-strong)] bg-[var(--surface-soft)] text-[var(--fg)] hover:border-[var(--bio-green-border)]'
            }`}
          >
            <SlidersHorizontal
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 shrink-0 text-[var(--muted)]"
            />
            <span>Options</span>
            {activeAdvancedCount > 0 && (
              <span className="font-mono text-[11px] font-medium text-[var(--bio-green)] tabular-nums">
                {activeAdvancedCount}
              </span>
            )}
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className={`h-4 w-4 shrink-0 text-[var(--muted)] transition-transform duration-150 ${
                optionsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onSavePlan}
            disabled={!canSavePlan || isSolving}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface-soft)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--bio-green-border)] transition-colors duration-150 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <BookmarkPlus
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--muted)] shrink-0"
            />
            <span>Save plan</span>
          </button>

          <button
            type="button"
            onClick={onSaveToProtocol}
            disabled={!canSavePlan || isSolving}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-[var(--surface-soft)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--bio-green-border)] transition-colors duration-150 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <ClipboardCheck
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--muted)] shrink-0"
            />
            <span>Save to Protocol</span>
          </button>

          <button
            type="button"
            onClick={onReOptimize}
            disabled={isSolving}
            className="btn-bio-primary inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap disabled:cursor-wait disabled:opacity-65"
          >
            <RefreshCw
              aria-hidden="true"
              strokeWidth={1.5}
              className={`h-4 w-4 shrink-0 ${isSolving ? 'animate-spin' : ''}`}
            />
            <span>Re-optimize</span>
          </button>
        </div>
      </div>

      {/* Collapsible Advanced Options & Synced Constraints Sub-Strip */}
      {optionsOpen && (
        <div
          id="control-bar-advanced-options"
          className="mt-4 space-y-4 border-t border-[var(--line)] pt-4"
        >
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
            {/* Retailer */}
            <div className="min-w-0">
              <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
                Retailer
              </div>
              <SegmentedTablist<RetailerSelection>
                ariaLabel="Retailer Source"
                value={settings.retailer}
                onSelect={(id) => update('retailer', id)}
                options={[
                  { id: 'best_mix', label: 'Best Mix' },
                  { id: 'cargills', label: 'Cargills' },
                  { id: 'keells', label: 'Keells' },
                  { id: 'arpico', label: 'Arpico' },
                ]}
              />
            </div>

            {/* Greens prep */}
            <div className="min-w-0">
              <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
                Greens prep
              </div>
              <SegmentedTablist<GreensPrepMode>
                ariaLabel="Leafy Greens Preparation"
                value={settings.greensPrep}
                onSelect={(id) => update('greensPrep', id)}
                options={[
                  {
                    id: 'raw_sambola',
                    label: 'Raw Sambola',
                    title: '100% Vitamin C retention on raw-capable greens',
                  },
                  {
                    id: 'cooked_mallung',
                    label: 'Cooked Mallung',
                    title: '50% Vitamin C retention after heat cooking',
                  },
                ]}
              />
            </div>

            {/* Plate mode */}
            <div className="min-w-0">
              <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
                Plate
              </div>
              <SegmentedTablist<PlateMode>
                ariaLabel="Solver Plate Mode"
                value={settings.plateMode}
                onSelect={(id) => update('plateMode', id)}
                options={[
                  {
                    id: 'realistic',
                    label: 'Realistic',
                    title:
                      'Enforces Sri Lankan rice + dhal + vegetable plate realism',
                  },
                  {
                    id: 'strict_cheapest',
                    label: 'Strict Min',
                    title:
                      'Pure mathematical minimum cost without culinary floors',
                  },
                ]}
              />
            </div>

            {/* Dairy in Veg */}
            <div className="min-w-0">
              <div className="mb-1 text-xs font-normal leading-4 text-[var(--muted)]">
                Dairy in veg
              </div>
              <button
                type="button"
                aria-pressed={settings.includeDairyInStrictVeg}
                title="Include milk or curd when Vegetarian diet is selected"
                onClick={() =>
                  update(
                    'includeDairyInStrictVeg',
                    !settings.includeDairyInStrictVeg
                  )
                }
                className={`inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                  settings.includeDairyInStrictVeg
                    ? 'border-[var(--bio-green-border)] bg-[var(--bio-green-soft)] text-[var(--bio-green)]'
                    : 'border-[var(--line)] bg-[var(--surface-soft)] text-[var(--muted)] hover:text-[var(--fg)]'
                }`}
              >
                <span>
                  {settings.includeDairyInStrictVeg ? 'Included' : 'Plant-only'}
                </span>
              </button>
            </div>
          </div>

          {/* Synced Custom Targets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--line)]">
            <label className="block">
              <span className="block mb-1 text-[11px] text-[var(--muted)]">
                Min kcal (optional)
              </span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Profile default"
                value={customTargets.kcalMin ?? ''}
                onChange={(e) => updateTargetField('kcalMin', e.target.value)}
                className="w-full h-9 rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] placeholder:text-[var(--subtle)] focus:outline-none focus:border-[var(--bio-green)]"
              />
            </label>
            <label className="block">
              <span className="block mb-1 text-[11px] text-[var(--muted)]">
                Max kcal (optional)
              </span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Profile default"
                value={customTargets.kcalMax ?? ''}
                onChange={(e) => updateTargetField('kcalMax', e.target.value)}
                className="w-full h-9 rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] placeholder:text-[var(--subtle)] focus:outline-none focus:border-[var(--bio-green)]"
              />
            </label>
            <label className="block">
              <span className="block mb-1 text-[11px] text-[var(--muted)]">
                Min protein g (PDCAAS)
              </span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Profile default"
                value={customTargets.digestibleProteinG ?? ''}
                onChange={(e) =>
                  updateTargetField('digestibleProteinG', e.target.value)
                }
                className="w-full h-9 rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] placeholder:text-[var(--subtle)] focus:outline-none focus:border-[var(--bio-green)]"
              />
            </label>
            <label className="block">
              <span className="block mb-1 text-[11px] text-[var(--muted)]">
                Max sodium mg
              </span>
              <input
                type="number"
                inputMode="numeric"
                placeholder="2300"
                value={customTargets.maxSodiumMg ?? ''}
                onChange={(e) =>
                  updateTargetField('maxSodiumMg', e.target.value)
                }
                className="w-full h-9 rounded-[14px] border border-[var(--line-strong)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--fg)] placeholder:text-[var(--subtle)] focus:outline-none focus:border-[var(--bio-green)]"
              />
            </label>
          </div>

          {/* Quick Food Exclusions (Synced Custom Constraints) */}
          {quickExclusionFoods.length > 0 && (
            <div className="pt-3 border-t border-[var(--line)]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] text-[var(--muted)]">
                  Exclude foods from solver (synced)
                </span>
                {customConstraints.excludedFoodIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onCustomConstraintsChange({
                        ...customConstraints,
                        excludedFoodIds: [],
                        updatedAt: Date.now(),
                      })
                    }
                    className="font-mono text-[11px] text-[var(--bio-crimson)] hover:underline cursor-pointer"
                  >
                    Clear exclusions
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {quickExclusionFoods.map((food) => {
                  const excluded = customConstraints.excludedFoodIds.includes(
                    food.id
                  );
                  return (
                    <button
                      key={food.id}
                      type="button"
                      aria-pressed={excluded}
                      onClick={() => toggleExcludedFood(food.id)}
                      className={`h-7 rounded-full border px-3 text-xs transition-colors duration-150 cursor-pointer ${
                        excluded
                          ? 'border-[var(--bio-crimson-border)] bg-[var(--bio-crimson-soft)] text-[var(--bio-crimson)] line-through'
                          : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]'
                      }`}
                    >
                      {food.local_name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
