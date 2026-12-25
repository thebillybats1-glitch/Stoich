import type { UserPriceOverride } from '../types/nutrition';

const DB_NAME = 'nutro_lk_db';
const DB_VERSION = 1;
const STORE_NAME = 'price_overrides';
const LS_FALLBACK_KEY = 'nutro_lk_price_overrides_v2';

export const MIN_OVERRIDE_PRICE_LKR = 1;
export const MAX_OVERRIDE_PRICE_LKR = 100_000;
export const MIN_OVERRIDE_PER_100G_LKR = 0.01;
export const MAX_OVERRIDE_PER_100G_LKR = 100_000;

const SAFE_FOOD_ID_RE = /^[a-z0-9_]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function isValidOverridePrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= MIN_OVERRIDE_PRICE_LKR &&
    value <= MAX_OVERRIDE_PRICE_LKR
  );
}

export function sanitizePriceOverride(
  raw: unknown,
  allowedFoodIds?: ReadonlySet<string>
): UserPriceOverride | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const rec = raw as Record<string, unknown>;
  const foodId = rec.food_id;
  if (
    typeof foodId !== 'string' ||
    !SAFE_FOOD_ID_RE.test(foodId) ||
    FORBIDDEN_KEYS.has(foodId)
  ) {
    return null;
  }
  if (allowedFoodIds && !allowedFoodIds.has(foodId)) {
    return null;
  }

  const purchasePrice = Number(rec.purchase_unit_price_lkr);
  const per100g = Number(rec.lkr_per_100g_edible);

  if (
    !Number.isFinite(purchasePrice) ||
    purchasePrice < MIN_OVERRIDE_PRICE_LKR ||
    purchasePrice > MAX_OVERRIDE_PRICE_LKR
  ) {
    return null;
  }

  if (
    !Number.isFinite(per100g) ||
    per100g < MIN_OVERRIDE_PER_100G_LKR ||
    per100g > MAX_OVERRIDE_PER_100G_LKR
  ) {
    return null;
  }

  let updatedAt: string;
  if (
    typeof rec.updated_at === 'string' &&
    !Number.isNaN(Date.parse(rec.updated_at))
  ) {
    updatedAt = rec.updated_at;
  } else {
    updatedAt = new Date().toISOString();
  }

  return {
    food_id: foodId,
    purchase_unit_price_lkr: Number(purchasePrice.toFixed(2)),
    lkr_per_100g_edible: Number(per100g.toFixed(2)),
    updated_at: updatedAt,
  };
}

export function sanitizePriceOverridesMap(
  raw: unknown,
  allowedFoodIds?: ReadonlySet<string>
): Record<string, UserPriceOverride> {
  const sanitized: Record<string, UserPriceOverride> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return sanitized;
  }

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key) || !SAFE_FOOD_ID_RE.test(key)) continue;
    const clean = sanitizePriceOverride(value, allowedFoodIds);
    if (clean && clean.food_id === key) {
      sanitized[clean.food_id] = clean;
    }
  }

  return sanitized;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'food_id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function readLocalStorage(
  allowedFoodIds?: ReadonlySet<string>
): Record<string, UserPriceOverride> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return sanitizePriceOverridesMap(parsed, allowedFoodIds);
  } catch {
    return {};
  }
}

function writeLocalStorage(map: Record<string, UserPriceOverride>) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export async function loadPriceOverrides(
  allowedFoodIds?: ReadonlySet<string>
): Promise<Record<string, UserPriceOverride>> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        const map: Record<string, UserPriceOverride> = {};
        for (const item of list) {
          const clean = sanitizePriceOverride(item, allowedFoodIds);
          if (clean) {
            map[clean.food_id] = clean;
          }
        }
        // Merge any LocalStorage mirror if IndexedDB was empty
        if (Object.keys(map).length === 0) {
          resolve(readLocalStorage(allowedFoodIds));
          return;
        }
        resolve(map);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readLocalStorage(allowedFoodIds);
  }
}

export async function savePriceOverride(
  override: UserPriceOverride
): Promise<void> {
  const clean = sanitizePriceOverride(override);
  if (!clean) return;

  const current = readLocalStorage();
  current[clean.food_id] = clean;
  writeLocalStorage(current);

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(clean);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // LocalStorage fallback already saved
  }
}

export async function deletePriceOverride(foodId: string): Promise<void> {
  if (!SAFE_FOOD_ID_RE.test(foodId) || FORBIDDEN_KEYS.has(foodId)) return;

  const current = readLocalStorage();
  delete current[foodId];
  writeLocalStorage(current);

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(foodId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // LocalStorage fallback already updated
  }
}

export async function clearAllPriceOverrides(): Promise<void> {
  writeLocalStorage({});
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // LocalStorage fallback already cleared
  }
}
