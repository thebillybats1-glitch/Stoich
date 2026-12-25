import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import type {
  FoodItem,
  PricesDataset,
  ResolvedPrice,
  UserPriceOverride,
} from '../types/nutrition';
import { purchasePriceToPer100gEdible } from '../engine/price_resolver';
import {
  MAX_OVERRIDE_PRICE_LKR,
  MIN_OVERRIDE_PRICE_LKR,
  isValidOverridePrice,
} from '../storage/overrides';

export interface PolaOverrideDrawerProps {
  isOpen: boolean;
  focusFoodId: string | null;
  foods: FoodItem[];
  pricesDataset: PricesDataset;
  resolvedPrices: Record<string, ResolvedPrice>;
  overrides: Record<string, UserPriceOverride>;
  onSaveOverride: (food: FoodItem, purchaseUnitPriceLkr: number) => void;
  onRemoveOverride: (foodId: string) => void;
  onResetAll: () => void;
  onClose: () => void;
}

type FilterTab =
  | 'all'
  | 'grain_staple'
  | 'pulse_legume'
  | 'leafy_green'
  | 'vegetable'
  | 'protein_animal'
  | 'fat_coconut'
  | 'overridden';

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'grain_staple', label: 'Grains' },
  { id: 'pulse_legume', label: 'Pulses & soy' },
  { id: 'leafy_green', label: 'Greens / Pala' },
  { id: 'vegetable', label: 'Vegetables' },
  { id: 'protein_animal', label: 'Fish, eggs & dairy' },
  { id: 'fat_coconut', label: 'Pol & oils' },
  { id: 'overridden', label: 'Overrides' },
];

function formatLkr(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

export function PolaOverrideDrawer({
  isOpen,
  focusFoodId,
  foods,
  pricesDataset,
  resolvedPrices,
  overrides,
  onSaveOverride,
  onRemoveOverride,
  onResetAll,
  onClose,
}: PolaOverrideDrawerProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [invalidMap, setInvalidMap] = useState<Record<string, string>>({});

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      if (focusFoodId) {
        const target = foods.find((f) => f.id === focusFoodId);
        if (target) {
          setQuery(target.local_name);
          setTab('all');
        }
      }
      const raf = requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    } else if (previouslyFocusedRef.current) {
      previouslyFocusedRef.current.focus();
      previouslyFocusedRef.current = null;
    }
  }, [isOpen, focusFoodId, foods]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter((f) => {
      if (tab === 'overridden') {
        if (!overrides[f.id] && !resolvedPrices[f.id]?.is_overridden) return false;
      } else if (tab === 'pulse_legume') {
        if (f.category !== 'pulse_legume' && f.category !== 'packaged_protein')
          return false;
      } else if (tab === 'protein_animal') {
        if (
          f.category !== 'fish_seafood' &&
          f.category !== 'meat_poultry' &&
          f.category !== 'egg' &&
          f.category !== 'dairy' &&
          f.category !== 'supplement'
        )
          return false;
      } else if (tab !== 'all') {
        if (f.category !== tab) return false;
      }

      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.local_name.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [foods, query, tab, overrides, resolvedPrices]);

  if (!isOpen) return null;

  const overrideCount = Object.keys(overrides).length;

  const clearDraft = (foodId: string) => {
    setDraftValues((prev) => {
      if (!(foodId in prev)) return prev;
      const copy = { ...prev };
      delete copy[foodId];
      return copy;
    });
    setInvalidMap((prev) => {
      if (!(foodId in prev)) return prev;
      const copy = { ...prev };
      delete copy[foodId];
      return copy;
    });
  };

  const commitDraft = (food: FoodItem) => {
    const raw = draftValues[food.id];
    if (raw === undefined) return;
    const trimmed = raw.trim();
    if (trimmed === '') {
      clearDraft(food.id);
      return;
    }
    const parsed = Number(trimmed);
    if (!isValidOverridePrice(parsed)) {
      setInvalidMap((prev) => ({
        ...prev,
        [food.id]: `Enter Rs. ${MIN_OVERRIDE_PRICE_LKR}–${MAX_OVERRIDE_PRICE_LKR.toLocaleString('en-US')}`,
      }));
      return;
    }
    onSaveOverride(food, Number(parsed.toFixed(2)));
    clearDraft(food.id);
  };

  const handleRemoveOverride = (foodId: string) => {
    clearDraft(foodId);
    onRemoveOverride(foodId);
  };

  const handleResetAll = () => {
    setDraftValues({});
    setInvalidMap({});
    onResetAll();
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIdx = (idx + 1) % TABS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIdx = (idx - 1 + TABS.length) % TABS.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = TABS.length - 1;
    }
    if (nextIdx !== -1) {
      event.preventDefault();
      setTab(TABS[nextIdx].id);
      tabButtonRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <div
      id="pola-override-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pola-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-surface w-full max-w-xl bg-[var(--surface)] text-[var(--fg)] border-l border-[var(--line)] h-full flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="pola-drawer-title"
              className="font-display text-lg font-medium text-[var(--fg)] leading-6 text-balance"
            >
              Pola &amp; custom price overrides
            </h2>
            <p className="text-xs text-[var(--muted)] mt-1 leading-5 text-balance">
              Override any quote locally — solver recalculates in LKR/100g edible
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex h-8 items-center gap-2 rounded-full border border-[var(--bio-crimson-border)] bg-[var(--bio-crimson-soft)] px-3.5 font-mono text-xs font-medium tabular-nums text-[var(--bio-crimson)] hover:opacity-90 transition-opacity duration-150 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="h-4 w-4"
                />
                Reset ({overrideCount})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Pola price overrides drawer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--fg)] transition-colors duration-150 cursor-pointer"
            >
              <X aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="px-6 py-4 border-b border-[var(--line)] bg-[var(--surface-soft)] space-y-3">
          <div className="relative">
            <label htmlFor="pola-search-input" className="sr-only">
              Search Sri Lankan foods by local or English name
            </label>
            <Search
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              id="pola-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search foods"
              className="w-full h-9 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] pl-9 pr-9 text-xs text-[var(--fg)] placeholder:text-[var(--subtle)] focus:outline-none focus:border-[var(--bio-green)] transition-colors duration-150"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear food search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--muted)] hover:text-[var(--fg)] transition-colors duration-150 cursor-pointer"
              >
                <X aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter foods by category"
            className="flex flex-wrap gap-1.5"
          >
            {TABS.map((t, idx) => {
              const isActive = tab === t.id;
              const label =
                t.id === 'overridden' && overrideCount > 0
                  ? `${t.label} (${overrideCount})`
                  : t.label;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabButtonRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`h-7 whitespace-nowrap rounded-full border px-3 text-xs tabular-nums transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[var(--bio-green)] text-[var(--on-green)] border-[var(--bio-green)] font-medium'
                      : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Food List */}
        <div
          role="tabpanel"
          aria-label="Filtered Sri Lankan food prices"
          className="flex-1 overflow-y-auto divide-y divide-[var(--line)] px-6"
        >
          {filteredFoods.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-xs text-[var(--muted)]">
                No food items match your current filter
              </p>
              {(query || tab !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setTab('all');
                  }}
                  className="inline-flex h-8 items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--fg)] hover:bg-[var(--surface-soft)] transition-colors duration-150 cursor-pointer"
                >
                  Show all items
                </button>
              )}
            </div>
          ) : (
            filteredFoods.map((food) => {
              const resolved = resolvedPrices[food.id];
              const entry = pricesDataset.items[food.id];
              const hasDirectOverride = Boolean(overrides[food.id]);
              const isDerivedOverride =
                !hasDirectOverride && Boolean(resolved?.is_overridden);

              const basePurchasePrice = resolved?.purchase_unit_price_lkr ?? 0;
              const basePer100g = resolved?.lkr_per_100g_edible ?? 0;

              const draftStr = draftValues[food.id];
              const inputVal =
                draftStr ?? String(Math.round(basePurchasePrice));
              const draftNum = draftStr !== undefined ? Number(draftStr) : NaN;
              const errorMsg = invalidMap[food.id];

              const previewPer100g =
                draftStr !== undefined && isValidOverridePrice(draftNum)
                  ? purchasePriceToPer100gEdible(draftNum, food)
                  : basePer100g;
              const previewUnitPrice =
                draftStr !== undefined && isValidOverridePrice(draftNum)
                  ? draftNum
                  : basePurchasePrice;

              const inputId = `pola-price-${food.id}`;
              const errorId = `pola-error-${food.id}`;

              return (
                <div
                  key={food.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-display text-sm font-medium text-[var(--fg)]">
                        {food.local_name}
                      </span>
                      {food.name !== food.local_name && (
                        <span className="text-xs text-[var(--muted)]">
                          {food.name}
                        </span>
                      )}
                      {hasDirectOverride && (
                        <span className="font-mono text-[11px] font-medium text-[var(--bio-green)]">
                          · Pola override
                        </span>
                      )}
                      {isDerivedOverride && (
                        <span className="font-mono text-[11px] font-medium text-[var(--bio-green)]">
                          · Synced from Pol
                        </span>
                      )}
                    </div>

                    {entry && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-[var(--subtle)] tabular-nums">
                        <span>Unit: {food.purchase_unit_label}</span>
                        {entry.quotes.cargills && (
                          <span>
                            · Cargills Rs.{' '}
                            {formatLkr(entry.quotes.cargills.raw_price_lkr)}
                          </span>
                        )}
                        {entry.quotes.keells && (
                          <span>
                            · Keells Rs.{' '}
                            {formatLkr(entry.quotes.keells.raw_price_lkr)}
                          </span>
                        )}
                        {entry.quotes.arpico && (
                          <span>
                            · Arpico Rs.{' '}
                            {formatLkr(entry.quotes.arpico.raw_price_lkr)}
                          </span>
                        )}
                      </div>
                    )}

                    {food.id === 'pol_grated_fresh' && (
                      <p className="font-mono text-[11px] text-[var(--bio-green)]">
                        Editing coconut price updates fresh Pol Kiri (1 nut = 400 ml)
                      </p>
                    )}
                  </div>

                  {/* Editable LKR Input */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <div className="flex flex-col items-start sm:items-end">
                      <label htmlFor={inputId} className="sr-only">
                        Price in LKR for {food.local_name} ({food.purchase_unit_label})
                      </label>
                      <div
                        className={`flex h-8 items-center rounded-lg border bg-[var(--surface)] px-2.5 transition-colors duration-150 ${
                          errorMsg
                            ? 'border-[var(--bio-crimson)]'
                            : 'border-[var(--line-strong)] focus-within:border-[var(--bio-green)]'
                        }`}
                      >
                        <span className="font-mono text-xs text-[var(--subtle)] mr-1.5">
                          Rs.
                        </span>
                        <input
                          id={inputId}
                          type="number"
                          inputMode="decimal"
                          min={MIN_OVERRIDE_PRICE_LKR}
                          max={MAX_OVERRIDE_PRICE_LKR}
                          step={1}
                          value={inputVal}
                          aria-invalid={Boolean(errorMsg)}
                          aria-describedby={errorMsg ? errorId : undefined}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftValues((prev) => ({
                              ...prev,
                              [food.id]: val,
                            }));
                            if (invalidMap[food.id]) {
                              setInvalidMap((prev) => {
                                const copy = { ...prev };
                                delete copy[food.id];
                                return copy;
                              });
                            }
                          }}
                          onBlur={() => commitDraft(food)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              commitDraft(food);
                            } else if (e.key === 'Escape') {
                              e.stopPropagation();
                              clearDraft(food.id);
                            }
                          }}
                          className="w-20 bg-transparent font-mono text-xs font-medium text-[var(--fg)] text-right focus:outline-none tabular-nums"
                        />
                      </div>
                      {errorMsg ? (
                        <span
                          id={errorId}
                          role="alert"
                          className="mt-1 font-mono text-[11px] text-[var(--bio-crimson)]"
                        >
                          {errorMsg}
                        </span>
                      ) : (
                        <span className="mt-1 font-mono text-[11px] text-[var(--subtle)] tabular-nums">
                          {food.is_supplement
                            ? `Rs. ${formatLkr(previewUnitPrice)} / tablet`
                            : `Rs. ${formatLkr(previewPer100g)} / 100g edible`}
                        </span>
                      )}
                    </div>

                    {hasDirectOverride && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOverride(food.id)}
                        title="Revert to supermarket price"
                        aria-label={`Revert ${food.name} to supermarket price`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--bio-crimson-border)] hover:bg-[var(--bio-crimson-soft)] hover:text-[var(--bio-crimson)] transition-colors duration-150 cursor-pointer"
                      >
                        <RotateCcw
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="h-4 w-4"
                        />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[var(--line)] bg-[var(--surface-soft)] flex items-center justify-between gap-3 font-mono text-xs text-[var(--muted)]">
          <span className="truncate tabular-nums">
            Baseline: {pricesDataset.location} ·{' '}
            {new Date(pricesDataset.generated_at).toLocaleDateString()}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-bio-primary inline-flex h-8 items-center rounded-lg px-4 font-sans text-xs font-medium cursor-pointer shrink-0"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
