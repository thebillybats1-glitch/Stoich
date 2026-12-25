import bundledFoods from '../data_bridge/foods';
import bundledPrices from '../data_bridge/prices';
import bundledProfiles from '../data_bridge/profiles';
import type {
  FoodItem,
  FoodPriceEntry,
  FoodsDataset,
  PricesDataset,
  ProfilesDataset,
} from '../types/nutrition';

const STATIC_DB_NAME = 'stoich_nutro_static_v1';
const STATIC_DB_VERSION = 1;
const STORE_FOODS = 'foods';
const STORE_PRICES = 'prices';
const STORE_META = 'meta';

export interface StaticNutritionDatasets {
  foodsDataset: FoodsDataset;
  pricesDataset: PricesDataset;
  profilesDataset: ProfilesDataset;
  source: 'indexeddb' | 'seeded' | 'memory';
}

const DATASET_VERSION = [
  bundledFoods.schema_version,
  bundledFoods.foods.length,
  bundledPrices.schema_version,
  bundledPrices.generated_at,
  bundledProfiles.schema_version,
].join('|');

let cachedPromise: Promise<StaticNutritionDatasets> | null = null;

function openStaticDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(STATIC_DB_NAME, STATIC_DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_FOODS)) {
        db.createObjectStore(STORE_FOODS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_PRICES)) {
        db.createObjectStore(STORE_PRICES, { keyPath: 'food_id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbGet<T>(store: IDBObjectStore, key: IDBValidKey): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result as T | undefined);
    req.onerror = () => reject(req.error);
  });
}

function idbGetAll<T>(store: IDBObjectStore): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function seedStaticDb(db: IDBDatabase): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_FOODS, STORE_PRICES, STORE_META], 'readwrite');
    const foodsStore = tx.objectStore(STORE_FOODS);
    const pricesStore = tx.objectStore(STORE_PRICES);
    const metaStore = tx.objectStore(STORE_META);

    foodsStore.clear();
    for (const food of bundledFoods.foods) {
      foodsStore.put(food);
    }

    pricesStore.clear();
    for (const entry of Object.values(bundledPrices.items)) {
      pricesStore.put(entry);
    }

    metaStore.put({
      key: 'foods_meta',
      schema_version: bundledFoods.schema_version,
      notes: bundledFoods.notes,
    });
    metaStore.put({
      key: 'prices_meta',
      schema_version: bundledPrices.schema_version,
      generated_at: bundledPrices.generated_at,
      location: bundledPrices.location,
      currency: bundledPrices.currency,
      retailer_run_status: bundledPrices.retailer_run_status,
    });
    metaStore.put({
      key: 'profiles_dataset',
      data: bundledProfiles,
    });
    metaStore.put({
      key: 'dataset_version',
      value: DATASET_VERSION,
      seeded_at: Date.now(),
    });

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB seed aborted'));
  });
}

async function readStaticDb(db: IDBDatabase): Promise<StaticNutritionDatasets | null> {
  const tx = db.transaction([STORE_FOODS, STORE_PRICES, STORE_META], 'readonly');
  const foodsStore = tx.objectStore(STORE_FOODS);
  const pricesStore = tx.objectStore(STORE_PRICES);
  const metaStore = tx.objectStore(STORE_META);

  const [versionRec, foodsMeta, pricesMeta, profilesRec, foods, priceList] =
    await Promise.all([
      idbGet<{ key: string; value: string }>(metaStore, 'dataset_version'),
      idbGet<{ key: string; schema_version: string; notes: string }>(metaStore, 'foods_meta'),
      idbGet<{
        key: string;
        schema_version: string;
        generated_at: string;
        location: string;
        currency: 'LKR';
        retailer_run_status: PricesDataset['retailer_run_status'];
      }>(metaStore, 'prices_meta'),
      idbGet<{ key: string; data: ProfilesDataset }>(metaStore, 'profiles_dataset'),
      idbGetAll<FoodItem>(foodsStore),
      idbGetAll<FoodPriceEntry>(pricesStore),
    ]);

  if (
    versionRec?.value !== DATASET_VERSION ||
    !foodsMeta ||
    !pricesMeta ||
    !profilesRec?.data ||
    foods.length !== bundledFoods.foods.length
  ) {
    return null;
  }

  const items: Record<string, FoodPriceEntry> = {};
  for (const entry of priceList) {
    items[entry.food_id] = entry;
  }

  return {
    foodsDataset: {
      schema_version: foodsMeta.schema_version,
      notes: foodsMeta.notes,
      foods,
    },
    pricesDataset: {
      schema_version: pricesMeta.schema_version,
      generated_at: pricesMeta.generated_at,
      location: pricesMeta.location,
      currency: pricesMeta.currency,
      retailer_run_status: pricesMeta.retailer_run_status,
      items,
    },
    profilesDataset: profilesRec.data,
    source: 'indexeddb',
  };
}

/**
 * Loads the read-only 83-food Sri Lankan bioavailability dataset from IndexedDB,
 * seeding it once on first launch or dataset schema bump. Never touches ColdStarter's
 * synced state payload.
 */
export function loadStaticDatasets(): Promise<StaticNutritionDatasets> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = (async () => {
    try {
      const db = await openStaticDb();
      const existing = await readStaticDb(db);
      if (existing) {
        return existing;
      }
      await seedStaticDb(db);
      const seeded = await readStaticDb(db);
      if (seeded) {
        return { ...seeded, source: 'seeded' as const };
      }
    } catch {
      // Fallback to bundled read-only dataset if IndexedDB is unavailable
    }

    return {
      foodsDataset: bundledFoods,
      pricesDataset: bundledPrices,
      profilesDataset: bundledProfiles,
      source: 'memory' as const,
    };
  })();

  return cachedPromise;
}
