import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  DailyOptimizationResult,
  FoodItem,
  OptimizerSettings,
} from './types/nutrition';
import {
  purchasePriceToPer100gEdible,
  resolveAllPrices,
} from './engine/price_resolver';
import { optimizeDailyMeals } from './engine/optimizer';
import { splitDailyBasketIntoMeals } from './engine/meal_splitter';
import { buildBioavailabilityStatus } from './engine/bioavailability_status';
import { deriveProtocolRulesFromSolve } from './engine/protocol_rules';
import { isValidOverridePrice } from './storage/overrides';
import { DEFAULT_SETTINGS, type HorizonDays } from './storage/settings';
import {
  loadStaticDatasets,
  type StaticNutritionDatasets,
} from './storage/datasetDb';
import {
  applyCustomConstraintsToFoods,
  applyCustomTargetsToProfile,
  extractActiveOverrides,
  MAX_SAVED_PLANS,
  sanitizeNutroSyncedState,
  type ColdStartHostBridge,
  type NutroCustomConstraints,
  type NutroCustomTargets,
  type NutroSyncedState,
  type ProtocolHabitRule,
  type SavedMealPlan,
} from './storage/hostBridge';
import { ControlBar } from './components/ControlBar';
import { BioavailabilityStatusStrip } from './components/BioavailabilityStatusStrip';
import { ProtocolBridgeModal } from './components/ProtocolBridgeModal';
import { NutrientBarsCard } from './components/NutrientBarsCard';
import { MealPlanGrid } from './components/MealPlanGrid';
import { DailyBasketTable } from './components/DailyBasketTable';
import { PolaOverrideDrawer } from './components/PolaOverrideDrawer';

type WorkbenchTab = 'meals' | 'ledger' | 'saved';

export interface AppProps {
  hostBridge: ColdStartHostBridge;
  registerSubRouteHandler?: (handler: (subRoute: string) => void) => void;
}

function formatLkr(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

export function App({ hostBridge, registerSubRouteHandler }: AppProps) {
  const [datasets, setDatasets] = useState<StaticNutritionDatasets | null>(null);
  const [nutroState, setNutroState] = useState<NutroSyncedState>(() =>
    sanitizeNutroSyncedState(hostBridge.getNutroState())
  );
  const [leftTab, setLeftTab] = useState<WorkbenchTab>(() => {
    const sub = hostBridge.initialSubRoute;
    if (sub === 'ledger' || sub === 'saved') return sub;
    return 'meals';
  });
  const [drawerOpen, setDrawerOpen] = useState(
    () => hostBridge.initialSubRoute === 'pola'
  );
  const [protocolModalOpen, setProtocolModalOpen] = useState(false);
  const [focusFoodId, setFocusFoodId] = useState<string | null>(null);
  const [solveNonce, setSolveNonce] = useState(0);
  const [result, setResult] = useState<DailyOptimizationResult | null>(null);
  const [solveError, setSolveError] = useState<string | null>(null);
  const [isSolving, setIsSolving] = useState(true);

  const mealsTabRef = useRef<HTMLButtonElement | null>(null);
  const ledgerTabRef = useRef<HTMLButtonElement | null>(null);
  const savedTabRef = useRef<HTMLButtonElement | null>(null);

  // Load static 83-food Sri Lankan dataset from IndexedDB (never synced)
  useEffect(() => {
    let active = true;
    loadStaticDatasets().then((loaded) => {
      if (active) {
        setDatasets(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const allowedFoodIds = useMemo(
    () =>
      datasets
        ? new Set(datasets.foodsDataset.foods.map((f) => f.id))
        : undefined,
    [datasets]
  );

  // Subscribe to remote Supabase merges / ColdStarter host state updates
  useEffect(() => {
    return hostBridge.subscribe((incoming) => {
      setNutroState(sanitizeNutroSyncedState(incoming, allowedFoodIds));
    });
  }, [hostBridge, allowedFoodIds]);

  // Listen to hash sub-routes pushed from ColdStarter shell (#nutro/meals, #nutro/ledger, #nutro/saved, #nutro/pola)
  useEffect(() => {
    if (!registerSubRouteHandler) return;
    registerSubRouteHandler((subRoute: string) => {
      if (subRoute === 'pola') {
        setFocusFoodId(null);
        setDrawerOpen(true);
      } else if (subRoute === 'ledger' || subRoute === 'saved' || subRoute === 'meals') {
        setDrawerOpen(false);
        setLeftTab(subRoute);
      }
    });
  }, [registerSubRouteHandler]);

  const commitNutroState = useCallback(
    (updater: (prev: NutroSyncedState) => NutroSyncedState) => {
      setNutroState((prev) => {
        const next = sanitizeNutroSyncedState(updater(prev), allowedFoodIds);
        hostBridge.saveNutroState(next);
        return next;
      });
    },
    [hostBridge, allowedFoodIds]
  );

  const settings: OptimizerSettings = useMemo(
    () => ({
      profileId: nutroState.settings.profileId,
      dietMode: nutroState.settings.dietMode,
      includeDairyInStrictVeg: nutroState.settings.includeDairyInStrictVeg,
      soakedPulses: nutroState.settings.soakedPulses,
      teaCoffeeWithMeals: nutroState.settings.teaCoffeeWithMeals,
      greensPrep: nutroState.settings.greensPrep,
      plateMode: nutroState.settings.plateMode,
      retailer: nutroState.settings.retailer,
    }),
    [nutroState.settings]
  );

  const horizonDays: HorizonDays = nutroState.settings.horizonDays;

  const activeOverrides = useMemo(
    () => extractActiveOverrides(nutroState.priceOverrides),
    [nutroState.priceOverrides]
  );

  const activeSavedPlans = useMemo(
    () =>
      nutroState.savedPlans
        .filter((p) => !p.deletedAt)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [nutroState.savedPlans]
  );

  const effectiveProfile = useMemo(() => {
    if (!datasets) return null;
    const base =
      datasets.profilesDataset.profiles[settings.profileId] ??
      datasets.profilesDataset.profiles[DEFAULT_SETTINGS.profileId];
    return applyCustomTargetsToProfile(base, nutroState.customTargets);
  }, [datasets, settings.profileId, nutroState.customTargets]);

  const constrainedFoods = useMemo(() => {
    if (!datasets) return [];
    return applyCustomConstraintsToFoods(
      datasets.foodsDataset.foods,
      nutroState.customConstraints
    );
  }, [datasets, nutroState.customConstraints]);

  const resolvedPrices = useMemo(() => {
    if (!datasets) return {};
    return resolveAllPrices(
      datasets.foodsDataset.foods,
      datasets.pricesDataset,
      settings.retailer,
      activeOverrides
    );
  }, [datasets, settings.retailer, activeOverrides]);

  // Solve LP/MILP via client-side HiGHS WASM (debounced slightly to avoid jank on rapid taps)
  useEffect(() => {
    if (!datasets || !effectiveProfile) return;
    let cancelled = false;
    setIsSolving(true);
    setSolveError(null);

    const timer = setTimeout(() => {
      optimizeDailyMeals(
        constrainedFoods,
        resolvedPrices,
        effectiveProfile,
        settings
      )
        .then((res) => {
          if (cancelled) return;
          if (res.status === 'error') {
            setSolveError(
              res.errorMessage ||
                'Solver could not produce a valid plan for the current inputs.'
            );
          } else {
            setResult(res);
            setSolveError(null);
          }
          setIsSolving(false);
        })
        .catch((err) => {
          if (cancelled) return;
          console.error('[NUTRO LK] HiGHS optimization failed:', err);
          setSolveError(
            err instanceof Error
              ? err.message
              : 'HiGHS WebAssembly solver failed to initialize.'
          );
          setIsSolving(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    datasets,
    constrainedFoods,
    resolvedPrices,
    effectiveProfile,
    settings,
    solveNonce,
  ]);

  const splitPlan = useMemo(() => {
    if (!result || result.status === 'error') return null;
    return splitDailyBasketIntoMeals(result);
  }, [result]);

  const handleSettingsChange = useCallback(
    (next: OptimizerSettings) => {
      commitNutroState((prev) => ({
        ...prev,
        settings: {
          ...next,
          horizonDays: prev.settings.horizonDays,
          updatedAt: Date.now(),
        },
      }));
    },
    [commitNutroState]
  );

  const handleHorizonChange = useCallback(
    (days: HorizonDays) => {
      commitNutroState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          horizonDays: days,
          updatedAt: Date.now(),
        },
      }));
    },
    [commitNutroState]
  );

  const handleCustomTargetsChange = useCallback(
    (next: NutroCustomTargets) => {
      commitNutroState((prev) => ({
        ...prev,
        customTargets: next,
      }));
    },
    [commitNutroState]
  );

  const handleCustomConstraintsChange = useCallback(
    (next: NutroCustomConstraints) => {
      commitNutroState((prev) => ({
        ...prev,
        customConstraints: next,
      }));
    },
    [commitNutroState]
  );

  const handleSaveOverride = useCallback(
    (food: FoodItem, purchaseUnitPriceLkr: number) => {
      if (!isValidOverridePrice(purchaseUnitPriceLkr)) return;
      const per100g = purchasePriceToPer100gEdible(purchaseUnitPriceLkr, food);
      if (!Number.isFinite(per100g) || per100g <= 0) return;

      const now = Date.now();
      commitNutroState((prev) => ({
        ...prev,
        priceOverrides: {
          ...prev.priceOverrides,
          [food.id]: {
            food_id: food.id,
            purchase_unit_price_lkr: Number(purchaseUnitPriceLkr.toFixed(2)),
            lkr_per_100g_edible: per100g,
            updated_at: new Date(now).toISOString(),
            updatedAt: now,
            deletedAt: null,
          },
        },
      }));
    },
    [commitNutroState]
  );

  const handleRemoveOverride = useCallback(
    (foodId: string) => {
      const now = Date.now();
      commitNutroState((prev) => {
        const existing = prev.priceOverrides[foodId];
        if (!existing) return prev;
        return {
          ...prev,
          priceOverrides: {
            ...prev.priceOverrides,
            [foodId]: {
              ...existing,
              updated_at: new Date(now).toISOString(),
              updatedAt: now,
              deletedAt: now,
            },
          },
        };
      });
    },
    [commitNutroState]
  );

  const handleResetAllOverrides = useCallback(() => {
    const now = Date.now();
    commitNutroState((prev) => {
      const nextOverrides: NutroSyncedState['priceOverrides'] = {};
      for (const [id, entry] of Object.entries(prev.priceOverrides)) {
        nextOverrides[id] = {
          ...entry,
          updated_at: new Date(now).toISOString(),
          updatedAt: now,
          deletedAt: now,
        };
      }
      return {
        ...prev,
        priceOverrides: nextOverrides,
      };
    });
  }, [commitNutroState]);

  const handleSaveCurrentPlan = useCallback(() => {
    if (!result || result.status === 'error') return;
    const now = Date.now();
    const dietLabel =
      settings.dietMode === 'non_veg'
        ? 'SL Omnivore'
        : settings.dietMode === 'egg_veg'
          ? 'Egg-Veg'
          : 'Vegetarian';
    const profileLabel = settings.profileId === 'lk_male_avg' ? 'Male' : 'Female';
    const plan: SavedMealPlan = {
      id: `nplan_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: `${dietLabel} · ${profileLabel} · Rs. ${formatLkr(result.totalCostLkr)}/d`,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      settingsSnapshot: { ...settings },
      horizonDays,
      totalCostLkr: result.totalCostLkr,
      items: result.items.map((item) => ({
        foodId: item.food.id,
        grams: item.grams,
        costLkr: item.costLkr,
      })),
      summaryTotals: {
        kcal: Math.round(result.totals.kcal),
        digestibleProteinG: Number(
          result.totals.digestible_protein_g.toFixed(1)
        ),
        absorbedIronMg: Number(result.totals.absorbed_iron_total_mg.toFixed(2)),
        absorbedCalciumMg: Math.round(result.totals.absorbed_calcium_mg),
      },
    };

    commitNutroState((prev) => {
      const active = prev.savedPlans.filter((p) => !p.deletedAt);
      const deleted = prev.savedPlans.filter((p) => p.deletedAt);
      const keptActive = [plan, ...active].slice(0, MAX_SAVED_PLANS);
      return {
        ...prev,
        savedPlans: [...keptActive, ...deleted.slice(0, MAX_SAVED_PLANS)],
      };
    });
    hostBridge.showToast?.('Saved meal plan');
  }, [result, settings, horizonDays, commitNutroState, hostBridge]);

  const handleLoadSavedPlan = useCallback(
    (plan: SavedMealPlan) => {
      commitNutroState((prev) => ({
        ...prev,
        settings: {
          ...plan.settingsSnapshot,
          horizonDays: plan.horizonDays,
          updatedAt: Date.now(),
        },
      }));
      setLeftTab('meals');
      hostBridge.onSubRouteChange?.('meals');
      hostBridge.showToast?.(`Loaded "${plan.name}"`);
    },
    [commitNutroState, hostBridge]
  );

  const handleDeleteSavedPlan = useCallback(
    (planId: string) => {
      const now = Date.now();
      commitNutroState((prev) => ({
        ...prev,
        savedPlans: prev.savedPlans.map((p) =>
          p.id === planId ? { ...p, deletedAt: now, updatedAt: now } : p
        ),
      }));
      hostBridge.showToast?.('Removed saved meal plan');
    },
    [commitNutroState, hostBridge]
  );

  const openDrawerForFood = (foodId: string | null) => {
    setFocusFoodId(foodId);
    setDrawerOpen(true);
    hostBridge.onSubRouteChange?.('pola');
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    hostBridge.onSubRouteChange?.(leftTab);
  };

  const selectWorkbenchTab = (next: WorkbenchTab) => {
    setLeftTab(next);
    hostBridge.onSubRouteChange?.(next);
  };

  const handleReOptimize = useCallback(() => {
    setSolveNonce((n) => n + 1);
  }, []);

  const handleWorkbenchTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    const order: WorkbenchTab[] = ['meals', 'ledger', 'saved'];
    const currentIdx = order.indexOf(leftTab);
    let nextIdx = -1;
    if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % order.length;
    else if (event.key === 'ArrowLeft')
      nextIdx = (currentIdx - 1 + order.length) % order.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = order.length - 1;

    if (nextIdx !== -1) {
      event.preventDefault();
      const nextTab = order[nextIdx];
      selectWorkbenchTab(nextTab);
      if (nextTab === 'meals') mealsTabRef.current?.focus();
      else if (nextTab === 'ledger') ledgerTabRef.current?.focus();
      else savedTabRef.current?.focus();
    }
  };

  const foodNameById = useMemo(() => {
    const map = new Map<string, string>();
    if (datasets) {
      for (const f of datasets.foodsDataset.foods) {
        map.set(f.id, f.local_name);
      }
    }
    return map;
  }, [datasets]);

  const overrideCount = Object.keys(activeOverrides).length;

  const bioStatusPills = useMemo(() => {
    if (!result || result.status === 'error' || !splitPlan || !effectiveProfile) {
      return [];
    }
    return buildBioavailabilityStatus(result, splitPlan, effectiveProfile, settings);
  }, [result, splitPlan, effectiveProfile, settings]);

  const derivedProtocolRules = useMemo(() => {
    if (!result || result.status === 'error' || !splitPlan) {
      return [];
    }
    return deriveProtocolRulesFromSolve(settings, result, splitPlan);
  }, [settings, result, splitPlan]);

  const handleConfirmProtocolRules = useCallback(
    (selectedRules: ProtocolHabitRule[]) => {
      if (typeof hostBridge.upsertProtocolHabits === 'function') {
        hostBridge.upsertProtocolHabits(selectedRules);
      } else {
        hostBridge.showToast?.(
          `Prepared ${selectedRules.length} protocol rules`
        );
      }
      setProtocolModalOpen(false);
    },
    [hostBridge]
  );

  return (
    <div id="nutro-root" className="w-full max-w-[1120px] mx-auto space-y-4 pb-6">
      <ControlBar
        settings={settings}
        horizonDays={horizonDays}
        customTargets={nutroState.customTargets}
        customConstraints={nutroState.customConstraints}
        foods={datasets?.foodsDataset.foods ?? []}
        overrideCount={overrideCount}
        solveTimeMs={result ? result.solveTimeMs : null}
        isSolving={isSolving}
        canSavePlan={Boolean(result && result.status !== 'error')}
        onChange={handleSettingsChange}
        onHorizonChange={handleHorizonChange}
        onCustomTargetsChange={handleCustomTargetsChange}
        onCustomConstraintsChange={handleCustomConstraintsChange}
        onOpenPola={() => openDrawerForFood(null)}
        onSavePlan={handleSaveCurrentPlan}
        onSaveToProtocol={() => setProtocolModalOpen(true)}
        onReOptimize={handleReOptimize}
      />

      {bioStatusPills.length > 0 && (
        <BioavailabilityStatusStrip pills={bioStatusPills} />
      )}

      {solveError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--bio-crimson-border)] bg-[var(--bio-crimson-soft)] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-[var(--fg)]">
            <AlertTriangle
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--bio-crimson)] shrink-0 mt-0.5"
            />
            <div>
              <p className="font-medium text-[var(--bio-crimson)]">
                Optimization engine encountered an issue
              </p>
              <p className="text-[var(--muted)] mt-1">{solveError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReOptimize}
            disabled={isSolving}
            className="self-start sm:self-auto inline-flex h-8 items-center gap-2 rounded-lg border border-[var(--bio-crimson-border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--bio-crimson)] hover:bg-[var(--bio-crimson)] hover:text-white transition-colors duration-150 cursor-pointer shrink-0 whitespace-nowrap"
          >
            <RefreshCw
              aria-hidden="true"
              strokeWidth={1.5}
              className={`h-4 w-4 ${isSolving ? 'animate-spin' : ''}`}
            />
            <span>Retry solver</span>
          </button>
        </div>
      )}

      {result && result.status !== 'error' && effectiveProfile && datasets ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column (~58%): Unified Meals / Grocery Ledger / Saved Plans Card */}
          <section
            aria-label="Meal Plan, Grocery Ledger, and Saved Plans"
            className="lg:col-span-7 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Workbench view"
                className="seg-track inline-flex items-center"
              >
                <button
                  ref={mealsTabRef}
                  id="tab-meals"
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'meals'}
                  aria-controls="panel-meals"
                  tabIndex={leftTab === 'meals' ? 0 : -1}
                  onClick={() => selectWorkbenchTab('meals')}
                  onKeyDown={handleWorkbenchTabKeyDown}
                  className={`h-7 rounded-full px-3.5 text-xs leading-4 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    leftTab === 'meals'
                      ? 'seg-btn-active font-medium'
                      : 'border border-transparent font-normal text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  Meals
                </button>
                <button
                  ref={ledgerTabRef}
                  id="tab-ledger"
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'ledger'}
                  aria-controls="panel-ledger"
                  tabIndex={leftTab === 'ledger' ? 0 : -1}
                  onClick={() => selectWorkbenchTab('ledger')}
                  onKeyDown={handleWorkbenchTabKeyDown}
                  className={`h-7 rounded-full px-3.5 text-xs leading-4 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    leftTab === 'ledger'
                      ? 'seg-btn-active font-medium'
                      : 'border border-transparent font-normal text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  Ledger
                  <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[var(--subtle)]">
                    {result.items.length}
                  </span>
                </button>
                <button
                  ref={savedTabRef}
                  id="tab-saved"
                  type="button"
                  role="tab"
                  aria-selected={leftTab === 'saved'}
                  aria-controls="panel-saved"
                  tabIndex={leftTab === 'saved' ? 0 : -1}
                  onClick={() => selectWorkbenchTab('saved')}
                  onKeyDown={handleWorkbenchTabKeyDown}
                  className={`h-7 rounded-full px-3.5 text-xs leading-4 transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    leftTab === 'saved'
                      ? 'seg-btn-active font-medium'
                      : 'border border-transparent font-normal text-[var(--muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  Saved
                  <span className="ml-1.5 font-mono text-[11px] tabular-nums text-[var(--subtle)]">
                    {activeSavedPlans.length}
                  </span>
                </button>
              </div>

              <span className="font-mono text-xs text-[var(--subtle)] whitespace-nowrap">
                {leftTab === 'meals'
                  ? '4 daily slots · Chronological'
                  : leftTab === 'ledger'
                    ? `${datasets.pricesDataset.location} · ${horizonDays === 1 ? 'Daily' : '7-day'}`
                    : 'Synced via Stoich'}
              </span>
            </div>

            {leftTab === 'meals' && splitPlan && (
              <div id="panel-meals" role="tabpanel" aria-labelledby="tab-meals">
                <MealPlanGrid split={splitPlan} />
              </div>
            )}

            {leftTab === 'ledger' && (
              <div id="panel-ledger" role="tabpanel" aria-labelledby="tab-ledger">
                <DailyBasketTable
                  items={result.items}
                  totalCostLkr={result.totalCostLkr}
                  settings={settings}
                  horizonDays={horizonDays}
                  onEditPrice={(foodId) => openDrawerForFood(foodId)}
                />
              </div>
            )}

            {leftTab === 'saved' && (
              <div
                id="panel-saved"
                role="tabpanel"
                aria-labelledby="tab-saved"
                className="divide-y divide-[var(--line)]"
              >
                {activeSavedPlans.length === 0 ? (
                  <div className="px-4 py-10 text-center space-y-2">
                    <Bookmark
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="h-5 w-5 text-[var(--subtle)] mx-auto"
                    />
                    <p className="text-xs text-[var(--muted)]">
                      No saved meal plans yet. Click <strong>Save plan</strong> above to snapshot and sync a plan across your devices.
                    </p>
                  </div>
                ) : (
                  activeSavedPlans.map((plan) => (
                    <div
                      key={plan.id}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="text-sm font-medium text-[var(--fg)] truncate">
                          {plan.name}
                        </div>
                        <div className="font-mono text-[11px] text-[var(--muted)] tabular-nums">
                          {plan.summaryTotals.kcal} kcal ·{' '}
                          {plan.summaryTotals.digestibleProteinG}g prot · Fe{' '}
                          {plan.summaryTotals.absorbedIronMg}mg · Ca{' '}
                          {plan.summaryTotals.absorbedCalciumMg}mg
                        </div>
                        <div className="text-[11px] text-[var(--subtle)] truncate">
                          {plan.items
                            .slice(0, 5)
                            .map((it) => foodNameById.get(it.foodId) ?? it.foodId)
                            .join(', ')}
                          {plan.items.length > 5
                            ? ` +${plan.items.length - 5} more`
                            : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedPlan(plan)}
                          className="h-7 rounded-full border border-[var(--bio-green-border)] bg-[var(--bio-green-soft)] px-3 text-xs font-medium text-[var(--bio-green)] hover:opacity-90 cursor-pointer"
                        >
                          Load
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedPlan(plan.id)}
                          aria-label={`Delete saved plan ${plan.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface-soft)] text-[var(--muted)] hover:border-[var(--bio-crimson-border)] hover:text-[var(--bio-crimson)] cursor-pointer"
                        >
                          <Trash2
                            aria-hidden="true"
                            strokeWidth={1.5}
                            className="h-3.5 w-3.5"
                          />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </section>

          {/* Right Column (~42%): Absorbed Assay, Cost KPIs & Biochemistry Notes */}
          <aside
            aria-label="Bioavailability Assay and Cost Summary"
            className="lg:col-span-5"
          >
            <NutrientBarsCard
              result={result}
              profile={effectiveProfile}
              settings={settings}
              horizonDays={horizonDays}
              isSolving={isSolving}
              onOpenPolaForFood={(foodId) => openDrawerForFood(foodId)}
            />
          </aside>
        </div>
      ) : !solveError ? (
        <div
          role="status"
          aria-live="polite"
          className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
        >
          <span className="sr-only">Initializing HiGHS WASM solver…</span>
          <div className="lg:col-span-7 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <div className="px-4 py-3 border-b border-[var(--line)] flex items-center justify-between">
              <div className="h-6 w-44 rounded-md bg-[var(--surface-soft)]" />
              <div className="h-4 w-36 rounded bg-[var(--surface-soft)]" />
            </div>
            <div className="p-4 space-y-4">
              <div className="h-24 rounded-lg bg-[var(--surface-soft)]" />
              <div className="h-28 rounded-lg bg-[var(--surface-soft)]" />
              <div className="h-24 rounded-lg bg-[var(--surface-soft)]" />
            </div>
          </div>
          <div className="lg:col-span-5 rounded-[22px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
            <div className="grid grid-cols-2 divide-x divide-[var(--line)] border-b border-[var(--line)]">
              <div className="p-4 space-y-2">
                <div className="h-3 w-20 rounded bg-[var(--surface-soft)]" />
                <div className="h-8 w-28 rounded bg-[var(--surface-soft)]" />
              </div>
              <div className="p-4 space-y-2">
                <div className="h-3 w-20 rounded bg-[var(--surface-soft)]" />
                <div className="h-8 w-28 rounded bg-[var(--surface-soft)]" />
              </div>
            </div>
            <div className="p-4 space-y-3">
              <div className="h-4 w-36 rounded bg-[var(--surface-soft)]" />
              <div className="h-7 rounded bg-[var(--surface-soft)]" />
              <div className="h-7 rounded bg-[var(--surface-soft)]" />
              <div className="h-7 rounded bg-[var(--surface-soft)]" />
            </div>
          </div>
        </div>
      ) : null}

      {datasets && (
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--subtle)]">
          <span>
            NUTRO LK · SL MoH BMI 21.0 · {datasets.foodsDataset.foods.length} SL
            foods (IndexedDB: {datasets.source}) · HiGHS WASM offline
          </span>
        </div>
      )}

      {datasets && (
        <PolaOverrideDrawer
          isOpen={drawerOpen}
          focusFoodId={focusFoodId}
          foods={datasets.foodsDataset.foods}
          pricesDataset={datasets.pricesDataset}
          resolvedPrices={resolvedPrices}
          overrides={activeOverrides}
          onSaveOverride={handleSaveOverride}
          onRemoveOverride={handleRemoveOverride}
          onResetAll={handleResetAllOverrides}
          onClose={closeDrawer}
        />
      )}

      <ProtocolBridgeModal
        isOpen={protocolModalOpen}
        derivedRules={derivedProtocolRules}
        onConfirm={handleConfirmProtocolRules}
        onClose={() => setProtocolModalOpen(false)}
      />
    </div>
  );
}

export default App;
