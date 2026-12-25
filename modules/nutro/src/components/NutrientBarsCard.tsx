import { useState } from 'react';
import { ChevronDown, Info, Pill, ShieldAlert } from 'lucide-react';
import type {
  DailyOptimizationResult,
  DemographicProfile,
  OptimizerSettings,
} from '../types/nutrition';

interface NutrientBarsCardProps {
  result: DailyOptimizationResult;
  profile: DemographicProfile;
  settings: OptimizerSettings;
  horizonDays: 1 | 7;
  isSolving: boolean;
  onOpenPolaForFood: (foodId: string) => void;
}

interface BarSpec {
  id: string;
  label: string;
  mechanism: string;
  rawValue: number;
  effectiveValue: number;
  target: number;
  unit: string;
  decimals: number;
}

function formatLkr(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

function formatNutrient(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function NutrientBarsCard({
  result,
  profile,
  settings,
  horizonDays,
  isSolving,
  onOpenPolaForFood,
}: NutrientBarsCardProps) {
  const [notesOpen, setNotesOpen] = useState(false);

  const t = profile.daily_targets_effective;
  const tot = result.totals;

  const displayCost = result.totalCostLkr * horizonDays;
  const monthlyLkr = Math.round(result.totalCostLkr * 30);
  const shortProfileLabel = profile.label.replace(
    /^Average Sri Lankan\s+/i,
    'SL '
  );

  const rows: BarSpec[] = [
    {
      id: 'protein',
      label: 'Protein',
      mechanism: 'PDCAAS digestible',
      rawValue: tot.raw_protein_g,
      effectiveValue: tot.digestible_protein_g,
      target: t.digestible_protein_g,
      unit: 'g',
      decimals: 1,
    },
    {
      id: 'iron',
      label: 'Iron (Fe)',
      mechanism: settings.teaCoffeeWithMeals
        ? 'Heme + non-heme · 0.55× tea'
        : 'Heme + non-heme + Vit C',
      rawValue: tot.raw_iron_mg,
      effectiveValue: tot.absorbed_iron_total_mg,
      target: t.absorbed_iron_mg,
      unit: 'mg',
      decimals: 2,
    },
    {
      id: 'zinc',
      label: 'Zinc (Zn)',
      mechanism: settings.soakedPulses
        ? 'Phytate-adjusted · soaked'
        : 'Phytate-adjusted',
      rawValue: tot.raw_zinc_mg,
      effectiveValue: tot.absorbed_zinc_mg,
      target: t.absorbed_zinc_mg,
      unit: 'mg',
      decimals: 2,
    },
    {
      id: 'calcium',
      label: 'Calcium (Ca)',
      mechanism: 'Oxalate-adjusted',
      rawValue: tot.raw_calcium_mg,
      effectiveValue: tot.absorbed_calcium_mg,
      target: t.absorbed_calcium_mg,
      unit: 'mg',
      decimals: 0,
    },
    {
      id: 'vit_a',
      label: 'Vitamin A',
      mechanism: '12:1 β-carotene + retinol',
      rawValue: tot.retinol_mcg + tot.beta_carotene_mcg / 12,
      effectiveValue: tot.effective_vit_a_rae_mcg,
      target: t.vitamin_a_rae_mcg,
      unit: 'mcg',
      decimals: 0,
    },
    {
      id: 'vit_c',
      label: 'Vitamin C',
      mechanism:
        settings.greensPrep === 'raw_sambola'
          ? 'Raw sambola 100%'
          : 'Cooked mallung 50%',
      rawValue: tot.raw_vit_c_mg,
      effectiveValue: tot.effective_vit_c_mg,
      target: t.effective_vitamin_c_mg,
      unit: 'mg',
      decimals: 1,
    },
    {
      id: 'vit_b12',
      label: 'Vitamin B12',
      mechanism: result.usedB12Supplement
        ? 'Retention + B12 tablet'
        : 'Post-cooking retention',
      rawValue: tot.raw_b12_mcg,
      effectiveValue: tot.effective_b12_mcg,
      target: t.vitamin_b12_mcg,
      unit: 'mcg',
      decimals: 2,
    },
  ];

  const retinolSafe = tot.retinol_mcg <= t.max_retinol_mcg + 5;
  const fiberSafe = tot.fiber_g >= t.fiber_g - 0.2;
  const sodiumSafe = tot.sodium_mg <= t.max_sodium_mg + 5;

  return (
    <div className="space-y-4">
      {/* 1. Main Assay & Cost Card */}
      <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        {/* Top 2-column KPI Strip */}
        <div className="grid grid-cols-2 divide-x divide-[var(--line)] border-b border-[var(--line)]">
          {/* Left KPI: Estimated cost */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-normal text-[var(--muted)]">
                Estimated cost
              </span>
              {isSolving && (
                <span className="font-mono text-xs text-[var(--bio-green)] whitespace-nowrap">
                  Solving…
                </span>
              )}
            </div>
            <div className="mt-2 font-mono text-[28px] font-medium tabular-nums leading-none text-[var(--fg)]">
              Rs. {formatLkr(displayCost)}
            </div>
            <div className="mt-2 font-mono text-xs text-[var(--muted)] tabular-nums">
              {horizonDays === 1
                ? `Daily · Rs. ${monthlyLkr.toLocaleString('en-US')}/mo`
                : `7-day · Rs. ${formatLkr(result.totalCostLkr)}/day`}
            </div>
          </div>

          {/* Right KPI: Daily energy */}
          <div className="p-4">
            <div className="text-xs font-normal text-[var(--muted)]">
              Daily energy
            </div>
            <div className="mt-2 font-mono text-[28px] font-medium tabular-nums leading-none text-[var(--fg)]">
              {Math.round(tot.kcal).toLocaleString('en-US')} kcal
            </div>
            <div className="mt-2 font-mono text-xs text-[var(--muted)] tabular-nums">
              {t.kcal_min.toLocaleString('en-US')}–
              {t.kcal_max.toLocaleString('en-US')} kcal · {shortProfileLabel}
            </div>
          </div>
        </div>

        {/* Contextual Alerts (only when active) */}
        {settings.dietMode === 'strict_veg' &&
          !settings.includeDairyInStrictVeg && (
            <div className="px-4 py-3 bg-[var(--bio-green-soft)] border-b border-[var(--bio-green-border)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-start gap-2 text-xs leading-5 text-[var(--fg)]">
                <Pill
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="h-4 w-4 text-[var(--muted)] shrink-0 mt-0.5"
                />
                <span>
                  <strong className="font-medium text-[var(--bio-green)]">
                    Plant-only B12 tablet:
                  </strong>{' '}
                  1× 100 mcg tablet included to meet the 2.4 mcg B12 target
                  without dairy or animal foods.
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenPolaForFood('vitamin_b12_tablet')}
                className="self-start sm:self-auto shrink-0 whitespace-nowrap rounded-full border border-[var(--bio-green-border)] bg-[var(--surface)] px-3.5 py-1 font-mono text-xs font-medium text-[var(--bio-green)] hover:bg-[var(--bio-green)] hover:text-[var(--on-green)] transition-colors duration-150 cursor-pointer"
              >
                Edit B12 price
              </button>
            </div>
          )}

        {settings.teaCoffeeWithMeals && (
          <div className="px-4 py-3 bg-[var(--bio-amber-soft)] border-b border-[var(--bio-amber-border)] flex items-start gap-2 text-xs leading-5 text-[var(--fg)]">
            <Info
              aria-hidden="true"
              strokeWidth={1.5}
              className="h-4 w-4 text-[var(--bio-amber)] shrink-0 mt-0.5"
            />
            <span>
              <strong className="font-medium text-[var(--bio-amber)]">
                0.55× tea/coffee tannin penalty:
              </strong>{' '}
              Mealtime polyphenols cut non-heme iron absorption by 45% (heme Fe
              unaffected). Spacing tea 60+ min lowers basket cost.
            </span>
          </div>
        )}

        {result.deficits.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="px-4 py-3 bg-[var(--bio-crimson-soft)] border-b border-[var(--bio-crimson-border)] space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--bio-crimson)]">
              <ShieldAlert
                aria-hidden="true"
                strokeWidth={1.5}
                className="h-4 w-4 shrink-0"
              />
              <span>Constraint shortfall (best-effort plan)</span>
            </div>
            <ul className="space-y-1">
              {result.deficits.map((d) => (
                <li
                  key={`${d.nutrientKey}-${d.direction}`}
                  className="text-xs leading-5 text-[var(--fg)]"
                >
                  <span className="font-mono font-medium tabular-nums text-[var(--bio-crimson)]">
                    {d.label}: {d.actual} {d.unit}{' '}
                    {d.direction === 'below_min' ? '<' : '>'} {d.target}{' '}
                    {d.unit}
                  </span>{' '}
                  <span className="text-[var(--muted)]">— {d.explanation}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Raw -> Absorbed Bioavailability Assay (Primary Visual Moment) */}
        <div className="p-4 space-y-3">
          <div className="space-y-1">
            <h2 className="font-display text-sm font-medium text-[var(--fg)] text-balance">
              Bioavailability assay
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-[2px] bg-[rgba(237,239,243,0.16)]" />
                Raw label
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-2 w-2 rounded-[2px] bg-[var(--bio-green)]" />
                Absorbed (daily)
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="h-3 w-0.5 bg-[var(--fg)] opacity-60" />
                Target
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {rows.map((row) => {
              const effRatio = row.effectiveValue / Math.max(row.target, 0.001);
              const rawRatio = row.rawValue / Math.max(row.target, 0.001);
              const targetNotchPct = 70;
              const effScale = Math.min(1, (effRatio * targetNotchPct) / 100);
              const rawScale = Math.min(1, (rawRatio * targetNotchPct) / 100);
              const isMet = effRatio >= 0.99;
              const showRawGhost =
                Math.abs(row.rawValue - row.effectiveValue) > row.target * 0.02;

              return (
                <div key={row.id} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--fg)] whitespace-nowrap shrink-0">
                      {row.label}
                    </span>

                    <div className="font-mono text-xs tabular-nums shrink-0 whitespace-nowrap">
                      <span
                        className={`font-medium ${
                          isMet
                            ? 'text-[var(--bio-green)]'
                            : 'text-[var(--bio-crimson)]'
                        }`}
                      >
                        {formatNutrient(row.effectiveValue, row.decimals)}
                      </span>
                      <span className="text-[var(--muted)]">
                        {' '}
                        / {row.target.toLocaleString('en-US')} {row.unit}
                      </span>
                      {showRawGhost && (
                        <span className="text-[11px] text-[var(--subtle)] ml-1.5">
                          (raw {formatNutrient(row.rawValue, row.decimals)})
                        </span>
                      )}
                    </div>
                  </div>

                  <div
                    role="progressbar"
                    aria-label={`${row.label} effective absorbed`}
                    aria-valuenow={Number(row.effectiveValue.toFixed(row.decimals))}
                    aria-valuemin={0}
                    aria-valuemax={row.target}
                    aria-valuetext={`${formatNutrient(row.effectiveValue, row.decimals)} of ${row.target} ${row.unit} (${Math.round(effRatio * 100)}%)`}
                    className="h-2 w-full rounded-full bg-[var(--bg)] relative overflow-hidden border border-[var(--line)]"
                  >
                    {showRawGhost && (
                      <div
                        className="absolute inset-0 origin-left bg-[rgba(237,239,243,0.14)] transition-transform duration-300 ease-[var(--ease-out)]"
                        style={{ transform: `scaleX(${rawScale})` }}
                        title={`Raw label: ${formatNutrient(row.rawValue, row.decimals)} ${row.unit}`}
                      />
                    )}
                    <div
                      className="absolute inset-0 origin-left rounded-full transition-transform duration-300 ease-[var(--ease-out)]"
                      style={{
                        transform: `scaleX(${effScale})`,
                        backgroundColor: isMet
                          ? 'var(--bio-green)'
                          : 'var(--bio-crimson)',
                      }}
                    />
                    <div
                      className="absolute inset-y-0 w-0.5 bg-[var(--fg)] opacity-60 z-10"
                      style={{ left: `${targetNotchPct}%` }}
                      title={`Target: ${row.target} ${row.unit}`}
                    />
                  </div>

                  <div className="font-mono text-[11px] text-[var(--subtle)]">
                    {row.mechanism}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet 3-Metric Safety Guardrails Strip */}
        <div className="px-4 py-3 bg-[var(--surface-soft)] border-t border-[var(--line)] grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
          <GuardrailItem
            safe={retinolSafe}
            text={`Retinol ${Math.round(tot.retinol_mcg).toLocaleString('en-US')}/${t.max_retinol_mcg.toLocaleString('en-US')} µg`}
          />
          <GuardrailItem
            safe={fiberSafe}
            text={`Fiber ${tot.fiber_g.toFixed(1)} ≥ ${t.fiber_g} g`}
          />
          <GuardrailItem
            safe={sodiumSafe}
            text={`Na ${Math.round(tot.sodium_mg).toLocaleString('en-US')} ≤ ${t.max_sodium_mg.toLocaleString('en-US')} mg`}
          />
        </div>
      </div>

      {/* 2. Collapsible Biochemistry Notes Accordion */}
      <div className="rounded-[22px] border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
        <button
          type="button"
          onClick={() => setNotesOpen((prev) => !prev)}
          aria-expanded={notesOpen}
          aria-controls="biochemistry-notes-panel"
          className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--surface-soft)] transition-colors duration-150"
        >
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-display text-sm font-medium text-[var(--fg)] whitespace-nowrap shrink-0">
              Biochemistry notes
            </span>
            <span className="font-mono text-[11px] text-[var(--subtle)] whitespace-nowrap">
              PDCAAS · phytates · retention
            </span>
          </div>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.5}
            className={`h-4 w-4 text-[var(--muted)] shrink-0 transition-transform duration-150 ${
              notesOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {notesOpen && (
          <div
            id="biochemistry-notes-panel"
            className="px-4 pb-4 pt-3 border-t border-[var(--line)] space-y-2 text-xs text-[var(--muted)] leading-5"
          >
            <p>
              <strong className="font-medium text-[var(--fg)]">
                Protein (PDCAAS):
              </strong>{' '}
              Weighted digestibility scaling adjusts raw label protein to
              absorbable yield (rice 0.62, dhal 0.64, egg/dairy/fish 1.00).
            </p>
            <p>
              <strong className="font-medium text-[var(--fg)]">
                Iron (heme vs non-heme &amp; synergy):
              </strong>{' '}
              Heme iron is fixed at 25% absorption; non-heme iron is penalized
              by phytates and tea tannins (0.55×) and enhanced up to +80% by
              co-placed Vitamin C (Hallberg model).
            </p>
            <p>
              <strong className="font-medium text-[var(--fg)]">
                Phytates, oxalates &amp; Ca²⁺ isolation:
              </strong>{' '}
              Soaking or sprouting boosts pulse Fe and Zn availability; dairy
              Ca²⁺ is isolated to Snack or Breakfast to prevent divalent
              competition with main-meal iron.
            </p>
            <p>
              <strong className="font-medium text-[var(--fg)]">
                Carotenoids &amp; cooking retention:
              </strong>{' '}
              12:1 β-carotene → RAE conversion requires ≥ 5 g micelle fat per
              carotenoid meal; raw greens sambola retains ~100% Vitamin C vs
              ~50% in cooked mallung; chicken liver is capped ≤ 25 g/day to
              respect the 3,000 mcg Retinol UL.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function GuardrailItem({ safe, text }: { safe: boolean; text: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap ${
        safe ? 'text-[var(--muted)]' : 'text-[var(--bio-crimson)]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${
          safe ? 'bg-[var(--bio-green)]' : 'bg-[var(--bio-crimson)]'
        }`}
      />
      <span>{text}</span>
    </span>
  );
}
