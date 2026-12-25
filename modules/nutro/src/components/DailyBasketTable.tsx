import { Pencil } from 'lucide-react';
import type { BasketItem, OptimizerSettings } from '../types/nutrition';

interface DailyBasketTableProps {
  items: BasketItem[];
  totalCostLkr: number;
  settings: OptimizerSettings;
  horizonDays: 1 | 7;
  onEditPrice: (foodId: string) => void;
}

function formatPurchaseUnitSuffix(label: string): string {
  const lead = label.split(' ')[0];
  if (label.includes('kg')) return `${lead}kg`;
  if (label.includes('bunch')) return `${lead} bch`;
  if (label.includes('nut')) return `${lead} nut`;
  if (label.includes('tablet')) return `${lead} tab`;
  if (label.includes('egg')) return `${lead} egg`;
  return lead;
}

function formatLkr(amount: number): string {
  return Math.round(amount).toLocaleString('en-US');
}

function getQtyLabel(item: BasketItem, horizonDays: 1 | 7): string {
  const f = item.food;
  const qtyGrams = item.grams * horizonDays;
  if (f.is_supplement) {
    const count = Math.round(qtyGrams);
    return `${count} ${count === 1 ? 'tab' : 'tabs'}`;
  }
  if (item.discreteUnits && f.unit_display_name) {
    const units = item.discreteUnits * horizonDays;
    return `${units} ${f.unit_display_name}${units > 1 ? 's' : ''} (${Math.round(qtyGrams)} g)`;
  }
  return qtyGrams >= 1000
    ? `${(qtyGrams / 1000).toFixed(2)} kg`
    : `${Math.round(qtyGrams)} g`;
}

function getItemMetaNotes(
  item: BasketItem,
  settings: OptimizerSettings
): string[] {
  const f = item.food;
  const notes: string[] = [];
  if (f.bioavailability.is_heme_iron) notes.push('Heme Fe');
  if (f.bioavailability.soakable && settings.soakedPulses)
    notes.push('Soaked ↑Fe/Zn');
  if (f.bioavailability.phytate_tier === 'high' && !settings.soakedPulses)
    notes.push('High phytate');
  if (f.bioavailability.oxalate_tier === 'high') notes.push('High oxalate');
  if (f.id === 'chicken_liver') notes.push('Capped ≤ 25 g');
  if (f.is_splittable_fat) notes.push('Micelle fat');
  if (f.is_dairy) notes.push('Dairy Ca');
  if (f.is_supplement) notes.push('B12 tablet');
  return notes;
}

export function DailyBasketTable({
  items,
  totalCostLkr,
  settings,
  horizonDays,
  onEditPrice,
}: DailyBasketTableProps) {
  const formattedTotal = formatLkr(totalCostLkr * horizonDays);

  return (
    <div>
      {/* Mobile (<sm): Stacked Ledger Rows */}
      <div className="sm:hidden divide-y divide-[var(--line)]">
        {items.map((item) => {
          const f = item.food;
          const cost = item.costLkr * horizonDays;
          const qtyLabel = getQtyLabel(item, horizonDays);
          const notes = getItemMetaNotes(item, settings);

          return (
            <div key={f.id} className="px-4 py-3 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-sm text-[var(--fg)] leading-5">
                    {f.local_name}
                  </div>
                  {f.name !== f.local_name && (
                    <div className="text-xs text-[var(--subtle)] leading-4">
                      {f.name}
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0 font-mono tabular-nums">
                  <div className="text-xs font-medium text-[var(--fg)] whitespace-nowrap">
                    Rs. {formatLkr(cost)}
                  </div>
                  <div className="text-xs text-[var(--muted)] whitespace-nowrap">
                    {qtyLabel}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[11px] text-[var(--subtle)] tabular-nums">
                  {[
                    ...notes,
                    `Fe ${item.effectiveTotals.absorbed_iron_base_mg.toFixed(2)} mg`,
                    `Ca ${Math.round(item.effectiveTotals.absorbed_calcium_mg)} mg`,
                  ].join(' · ')}
                </div>

                <button
                  type="button"
                  onClick={() => onEditPrice(f.id)}
                  aria-label={`Override price for ${f.local_name}, currently Rs. ${formatLkr(item.resolvedPrice.purchase_unit_price_lkr)} per ${formatPurchaseUnitSuffix(f.purchase_unit_label)}`}
                  className="inline-flex h-7 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface-soft)] px-2.5 font-mono text-[11px] tabular-nums text-[var(--fg)] hover:border-[var(--line-strong)] transition-colors duration-150 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    Rs. {formatLkr(item.resolvedPrice.purchase_unit_price_lkr)}/
                    {formatPurchaseUnitSuffix(f.purchase_unit_label)}
                  </span>
                  <SourceLabel source={item.resolvedPrice.source} />
                  <Pencil
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="h-3.5 w-3.5 text-[var(--muted)] shrink-0"
                  />
                </button>
              </div>
            </div>
          );
        })}

        <div className="px-4 py-3 bg-[var(--surface-soft)] border-t border-[var(--line-strong)] flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[var(--muted)]">
            {horizonDays === 1 ? 'Total daily cost' : 'Total 7-day estimate'}
          </span>
          <span className="font-display text-base font-semibold text-[var(--bio-green)] tabular-nums whitespace-nowrap">
            Rs. {formattedTotal}
          </span>
        </div>
      </div>

      {/* Tablet & Desktop (sm+): Ruled 4-column Ledger Table */}
      <div className="hidden sm:block">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[var(--surface-soft)] border-b border-[var(--line)] text-xs font-medium text-[var(--muted)]">
              <th scope="col" className="py-2 pl-4 pr-2 font-medium">
                Item
              </th>
              <th
                scope="col"
                className="py-2 px-2 text-right font-medium whitespace-nowrap"
              >
                {horizonDays === 1 ? 'Daily qty' : '7-day qty'}
              </th>
              <th
                scope="col"
                className="py-2 px-2 text-right font-medium whitespace-nowrap"
              >
                Unit rate
              </th>
              <th
                scope="col"
                className="py-2 pl-2 pr-4 text-right font-medium whitespace-nowrap"
              >
                {horizonDays === 1 ? 'Daily LKR' : '7-day LKR'}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--line)] text-xs">
            {items.map((item) => {
              const f = item.food;
              const cost = item.costLkr * horizonDays;
              const qtyLabel = getQtyLabel(item, horizonDays);
              const notes = getItemMetaNotes(item, settings);

              return (
                <tr
                  key={f.id}
                  className="hover:bg-[var(--surface-soft)] transition-colors duration-150 group"
                >
                  <td className="py-3 pl-4 pr-2">
                    <div className="font-medium text-sm text-[var(--fg)] leading-5">
                      {f.local_name}{' '}
                      {f.name !== f.local_name && (
                        <span className="text-xs font-normal text-[var(--subtle)]">
                          · {f.name}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[var(--subtle)] tabular-nums">
                      {[
                        ...notes,
                        `Fe ${item.effectiveTotals.absorbed_iron_base_mg.toFixed(2)} mg`,
                        `Ca ${Math.round(item.effectiveTotals.absorbed_calcium_mg)} mg`,
                      ].join(' · ')}
                    </div>
                  </td>

                  <td className="py-3 px-2 text-right font-mono text-xs tabular-nums text-[var(--fg)] whitespace-nowrap">
                    {qtyLabel}
                  </td>

                  <td className="py-3 px-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEditPrice(f.id)}
                      aria-label={`Override price for ${f.local_name}, currently Rs. ${formatLkr(item.resolvedPrice.purchase_unit_price_lkr)} per ${formatPurchaseUnitSuffix(f.purchase_unit_label)}`}
                      className="inline-flex items-center gap-2 rounded-[12px] border border-transparent hover:border-[var(--line-strong)] hover:bg-[var(--surface)] px-2.5 py-1 text-right transition-colors duration-150 cursor-pointer"
                      title="Override price in Local Pola drawer"
                    >
                      <div className="font-mono tabular-nums leading-4 text-right">
                        <div className="text-xs text-[var(--fg)]">
                          Rs.{' '}
                          {formatLkr(
                            item.resolvedPrice.purchase_unit_price_lkr
                          )}
                          <span className="text-[var(--subtle)]">
                            /{formatPurchaseUnitSuffix(f.purchase_unit_label)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--subtle)]">
                          Rs.{' '}
                          {formatLkr(item.resolvedPrice.lkr_per_100g_edible)}
                          /100g ·{' '}
                          <SourceLabel source={item.resolvedPrice.source} />
                        </div>
                      </div>
                      <Pencil
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="h-4 w-4 text-[var(--subtle)] group-hover:text-[var(--fg)] shrink-0"
                      />
                    </button>
                  </td>

                  <td className="py-3 pl-2 pr-4 text-right font-mono text-xs font-medium text-[var(--fg)] tabular-nums whitespace-nowrap">
                    Rs. {formatLkr(cost)}
                  </td>
                </tr>
              );
            })}
          </tbody>

          <tfoot>
            <tr className="border-t border-[var(--line-strong)] bg-[var(--surface-soft)]">
              <td
                colSpan={3}
                className="py-3 pl-4 pr-2 text-right text-xs font-medium text-[var(--muted)]"
              >
                {horizonDays === 1
                  ? 'Total daily cost'
                  : 'Total 7-day grocery estimate'}
              </td>
              <td className="py-3 pl-2 pr-4 text-right font-display text-base font-semibold text-[var(--bio-green)] tabular-nums whitespace-nowrap">
                Rs. {formattedTotal}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function SourceLabel({ source }: { source: string }) {
  const label =
    source === 'pola_override'
      ? 'Pola'
      : source === 'cargills'
        ? 'Cargills'
        : source === 'keells'
          ? 'Keells'
          : source === 'arpico'
            ? 'Arpico'
            : 'Seed';

  return (
    <span
      className={
        source === 'pola_override'
          ? 'font-medium text-[var(--bio-green)]'
          : 'text-[var(--muted)]'
      }
    >
      {label}
    </span>
  );
}
