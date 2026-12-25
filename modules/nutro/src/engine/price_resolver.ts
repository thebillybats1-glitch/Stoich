import type {
  FoodItem,
  FoodPriceEntry,
  PricesDataset,
  ResolvedPrice,
  RetailerId,
  RetailerPriceQuote,
  RetailerSelection,
  UserPriceOverride,
} from '../types/nutrition';

const RETAILERS: RetailerId[] = ['cargills', 'keells', 'arpico'];
const INVALID_PACK_LABELS = new Set([
  'add',
  'buy',
  'cart',
  'add to cart',
  'out of stock',
  'view',
  'new',
  'sale',
  'offer',
]);
const MIN_SEED_PRICE_RATIO = 0.4;
const MAX_SEED_PRICE_RATIO = 3.5;
export const MIN_VALID_PRICE_LKR = 0.01;
export const MAX_VALID_PRICE_LKR = 100_000;

function isPositiveFinitePrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= MIN_VALID_PRICE_LKR &&
    value <= MAX_VALID_PRICE_LKR
  );
}

const corruptedRetailersCache = new WeakMap<PricesDataset, Set<RetailerId>>();

function isPackLabelValid(packLabel: string | undefined): boolean {
  const trimmed = (packLabel ?? '').trim();
  if (trimmed.length < 2) return false;
  if (INVALID_PACK_LABELS.has(trimmed.toLowerCase())) return false;
  if (/^[\d.,%\s-]+$/.test(trimmed)) return false;
  const alphaCount = (trimmed.match(/[a-zA-Z]/g) ?? []).length;
  return alphaCount >= 2;
}

/**
 * Runtime flat-price corruption detector: flags any retailer whose live/cached feed
 * collapses unrelated pack sizes onto a single repeated raw price (e.g. Keells Rs. 202 bug).
 */
export function getCorruptedRetailers(prices: PricesDataset): Set<RetailerId> {
  const cached = corruptedRetailersCache.get(prices);
  if (cached) return cached;

  const corrupted = new Set<RetailerId>();
  const entries = Object.values(prices.items);

  for (const retailer of RETAILERS) {
    const nonSeedQuotes: Array<{ price: number; seedPack: string }> = [];
    for (const entry of entries) {
      const q = entry.quotes[retailer];
      if (q && q.status !== 'seed_fallback' && q.raw_price_lkr > 0) {
        nonSeedQuotes.push({
          price: Math.round(q.raw_price_lkr * 100) / 100,
          seedPack: entry.seed.pack_label,
        });
      }
    }

    if (nonSeedQuotes.length < 5) continue;

    const counts = new Map<number, { count: number; packs: Set<string> }>();
    for (const item of nonSeedQuotes) {
      let bucket = counts.get(item.price);
      if (!bucket) {
        bucket = { count: 0, packs: new Set<string>() };
        counts.set(item.price, bucket);
      }
      bucket.count += 1;
      bucket.packs.add(item.seedPack);
    }

    for (const bucket of counts.values()) {
      const ratio = bucket.count / nonSeedQuotes.length;
      if (
        (ratio >= 0.4 && bucket.packs.size >= 3) ||
        bucket.packs.size >= 5
      ) {
        corrupted.add(retailer);
        break;
      }
    }
  }

  corruptedRetailersCache.set(prices, corrupted);
  return corrupted;
}

export function isRetailerQuoteSane(
  retailer: RetailerId,
  quote: RetailerPriceQuote | undefined,
  entry: FoodPriceEntry,
  corruptedRetailers: Set<RetailerId>
): quote is RetailerPriceQuote {
  if (
    !quote ||
    !isPositiveFinitePrice(quote.lkr_per_100g_edible) ||
    !isPositiveFinitePrice(quote.raw_price_lkr)
  ) {
    return false;
  }
  if (quote.status === 'seed_fallback') return true;
  if (corruptedRetailers.has(retailer)) return false;
  if (!isPackLabelValid(quote.pack_label)) return false;

  const seedPer100g = entry.seed.lkr_per_100g_edible;
  if (isPositiveFinitePrice(seedPer100g)) {
    if (
      quote.lkr_per_100g_edible < seedPer100g * MIN_SEED_PRICE_RATIO ||
      quote.lkr_per_100g_edible > seedPer100g * MAX_SEED_PRICE_RATIO
    ) {
      return false;
    }
  }
  return true;
}

export function purchasePriceToPer100gEdible(
  purchaseUnitPriceLkr: number,
  food: FoodItem
): number {
  if (!isPositiveFinitePrice(purchaseUnitPriceLkr)) return 0;
  const edibleUnits = food.purchase_unit_edible_g / 100;
  if (!Number.isFinite(edibleUnits) || edibleUnits <= 0) return 0;
  const computed = purchaseUnitPriceLkr / edibleUnits;
  if (!Number.isFinite(computed) || computed <= 0) return 0;
  return Number(Math.min(MAX_VALID_PRICE_LKR, computed).toFixed(2));
}

export function per100gEdibleToPurchasePrice(
  lkrPer100gEdible: number,
  food: FoodItem
): number {
  if (!isPositiveFinitePrice(lkrPer100gEdible)) return 0;
  const edibleUnits = food.purchase_unit_edible_g / 100;
  if (!Number.isFinite(edibleUnits) || edibleUnits <= 0) return 0;
  const computed = lkrPer100gEdible * edibleUnits;
  if (!Number.isFinite(computed) || computed <= 0) return 0;
  return Number(Math.min(MAX_VALID_PRICE_LKR, computed).toFixed(2));
}

export function resolveFoodPrice(
  food: FoodItem,
  prices: PricesDataset,
  retailerSelection: RetailerSelection,
  overrides: Record<string, UserPriceOverride>
): ResolvedPrice {
  // 1. Direct user local Pola override
  const directOverride = overrides[food.id];
  if (
    directOverride &&
    isPositiveFinitePrice(directOverride.lkr_per_100g_edible) &&
    isPositiveFinitePrice(directOverride.purchase_unit_price_lkr)
  ) {
    return {
      food_id: food.id,
      lkr_per_100g_edible: directOverride.lkr_per_100g_edible,
      purchase_unit_price_lkr: directOverride.purchase_unit_price_lkr,
      source: 'pola_override',
      status: 'user_override',
      pack_label: food.purchase_unit_label,
      last_verified_at: directOverride.updated_at,
      is_overridden: true,
    };
  }

  // 2. Derived coconut milk (pol_kiri_fresh) inherits local Pola override from whole coconut (pol_grated_fresh)
  if (food.derived_from_food_id) {
    const parentOverride = overrides[food.derived_from_food_id];
    if (
      parentOverride &&
      isPositiveFinitePrice(parentOverride.purchase_unit_price_lkr)
    ) {
      const derivedPer100g = purchasePriceToPer100gEdible(
        parentOverride.purchase_unit_price_lkr,
        food
      );
      if (isPositiveFinitePrice(derivedPer100g)) {
        return {
          food_id: food.id,
          lkr_per_100g_edible: derivedPer100g,
          purchase_unit_price_lkr: parentOverride.purchase_unit_price_lkr,
          source: 'pola_override',
          status: 'user_override',
          pack_label: food.purchase_unit_label,
          last_verified_at: parentOverride.updated_at,
          is_overridden: true,
        };
      }
    }
  }

  const entry = prices.items[food.id];
  if (!entry) {
    return {
      food_id: food.id,
      lkr_per_100g_edible: 100,
      purchase_unit_price_lkr: per100gEdibleToPurchasePrice(100, food),
      source: 'seed',
      status: 'seed_fallback',
      pack_label: food.purchase_unit_label,
      last_verified_at: prices.generated_at,
      is_overridden: false,
    };
  }

  const corruptedRetailers = getCorruptedRetailers(prices);

  // 3. Single-supermarket mode (falls back cleanly to verified CRG/ARP/seed if feed failed sanity check)
  if (retailerSelection !== 'best_mix') {
    const quote = entry.quotes[retailerSelection];
    if (isRetailerQuoteSane(retailerSelection, quote, entry, corruptedRetailers)) {
      return {
        food_id: food.id,
        lkr_per_100g_edible: quote.lkr_per_100g_edible,
        purchase_unit_price_lkr: quote.raw_price_lkr,
        source: retailerSelection,
        status: quote.status,
        pack_label: quote.pack_label,
        last_verified_at: quote.last_verified_at,
        is_overridden: false,
      };
    }
  }

  // 4. Best Mix mode (and fallback): cheapest valid quote across Cargills, Keells, Arpico (or seed)
  let bestPer100g = entry.seed.lkr_per_100g_edible;
  let bestPurchase = entry.seed.raw_price_lkr;
  let bestSource: RetailerId | 'seed' = 'seed';
  let bestStatus = entry.seed.status;
  let bestPack = entry.seed.pack_label;
  let bestVerified = entry.seed.last_verified_at;

  for (const r of RETAILERS) {
    const q = entry.quotes[r];
    if (
      isRetailerQuoteSane(r, q, entry, corruptedRetailers) &&
      q.lkr_per_100g_edible <= bestPer100g
    ) {
      bestPer100g = q.lkr_per_100g_edible;
      bestPurchase = q.raw_price_lkr;
      bestSource = r;
      bestStatus = q.status;
      bestPack = q.pack_label;
      bestVerified = q.last_verified_at;
    }
  }

  return {
    food_id: food.id,
    lkr_per_100g_edible: bestPer100g,
    purchase_unit_price_lkr: bestPurchase,
    source: bestSource,
    status: bestStatus,
    pack_label: bestPack,
    last_verified_at: bestVerified,
    is_overridden: false,
  };
}

export function resolveAllPrices(
  foods: FoodItem[],
  prices: PricesDataset,
  retailerSelection: RetailerSelection,
  overrides: Record<string, UserPriceOverride>
): Record<string, ResolvedPrice> {
  const out: Record<string, ResolvedPrice> = {};
  for (const food of foods) {
    out[food.id] = resolveFoodPrice(food, prices, retailerSelection, overrides);
  }
  return out;
}
