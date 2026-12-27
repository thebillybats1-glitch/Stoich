(() => {
  "use strict";

  /* -------------------- Cloudflare D1 Sync Configuration -------------------- */
  const DEFAULT_D1_BASE_URL = "https://stoich-backend.thebillybats1.workers.dev";
  const DEFAULT_USER_ID = "demo-user";
  const CFG_STORAGE_KEY = "stoich_d1_cfg";
  const META_STORAGE_KEY = "stoich_d1_meta";
  const REFS_STORAGE_KEY = "stoich_d1_refs";
  const COMPOUNDS_CACHE_KEY = "stoich_compounds_cache_v1";
  const PHOTO_DB_NAME = "stoich_scan_photos_v1";
  const PHOTO_STORE = "photos";
  const PHOTO_MAX_DIM = 960;
  const PHOTO_THUMB_DIM = 160;
  const PHOTO_QUALITY = 0.72;
  const DEBOUNCE_MS = 2500;
  const PULL_LIMIT = 50;
  const PUSH_BATCH_SIZE = 50;
  const USER_ID_PATTERN = /^[A-Za-z0-9._:-]{1,64}$/;
  const SAFE_ID_CHARS = /[^A-Za-z0-9._:-]/g;

  let appHooks = {
    getState: null,
    saveState: null,
    mergeStates: null,
    onStateMerged: null,
    getUserId: null
  };

  let status = typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle";
  let errorMessage = "";
  let debounceTimer = null;
  let syncInFlight = null;
  let syncPendingAfterFlight = false;
  let photoDbPromise = null;
  const listeners = new Set();
  const photoListeners = new Set();

  /* -------------------- Storage Helpers -------------------- */
  function readJson(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (_) {}
  }

  function normalizeBaseUrl(url) {
    const cleaned = String(url || "").trim().replace(/\/+$/, "");
    if (!cleaned) return "";
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
      return parsed.origin + parsed.pathname.replace(/\/+$/, "");
    } catch (_) {
      return "";
    }
  }

  function getConfig() {
    const stored = readJson(CFG_STORAGE_KEY, {}) || {};
    const baseUrl = normalizeBaseUrl(
      stored.baseUrl !== undefined ? stored.baseUrl : DEFAULT_D1_BASE_URL
    );
    const apiKey = String(stored.apiKey || "").trim();
    const userId = String(stored.userId || "").trim();
    const enabled = stored.enabled !== undefined ? Boolean(stored.enabled) : Boolean(apiKey);
    return { baseUrl, apiKey, userId, enabled };
  }

  function setConfig(patch = {}) {
    const prev = getConfig();
    const next = {
      baseUrl: patch.baseUrl !== undefined ? normalizeBaseUrl(patch.baseUrl) : prev.baseUrl,
      apiKey: patch.apiKey !== undefined ? String(patch.apiKey || "").trim() : prev.apiKey,
      userId: patch.userId !== undefined ? String(patch.userId || "").trim() : prev.userId,
      enabled: patch.enabled !== undefined ? Boolean(patch.enabled) : prev.enabled
    };
    if (next.userId && !USER_ID_PATTERN.test(next.userId)) {
      throw new Error("User ID may only contain letters, numbers, '.', '_', ':', '-' (max 64 chars).");
    }
    writeJson(CFG_STORAGE_KEY, next);
    if (!next.apiKey || !next.enabled) {
      setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle", "");
    } else {
      emitStatus();
    }
    return next;
  }

  function clearConfig() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    syncPendingAfterFlight = false;
    writeJson(CFG_STORAGE_KEY, null);
    writeJson(META_STORAGE_KEY, null);
    writeJson(REFS_STORAGE_KEY, null);
    setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle", "");
  }

  function resolveEffectiveUserId(cfg = getConfig()) {
    if (cfg.userId && USER_ID_PATTERN.test(cfg.userId)) return cfg.userId;
    if (typeof appHooks.getUserId === "function") {
      try {
        const dynamicId = String(appHooks.getUserId() || "").trim();
        if (dynamicId && USER_ID_PATTERN.test(dynamicId)) return dynamicId;
      } catch (_) {}
    }
    return DEFAULT_USER_ID;
  }

  function isConfigured() {
    const cfg = getConfig();
    return Boolean(cfg.enabled && cfg.baseUrl && cfg.apiKey);
  }

  function getScopeKey(cfg = getConfig()) {
    return `${cfg.baseUrl}|${resolveEffectiveUserId(cfg)}`;
  }

  function loadMeta() {
    const raw = readJson(META_STORAGE_KEY, {}) || {};
    return {
      cursors: raw.cursors && typeof raw.cursors === "object" ? raw.cursors : {},
      pushed: raw.pushed && typeof raw.pushed === "object" ? raw.pushed : {},
      lastSyncedAt:
        typeof raw.lastSyncedAt === "number" && Number.isFinite(raw.lastSyncedAt)
          ? raw.lastSyncedAt
          : null,
      lastPulledCount: Number.isFinite(raw.lastPulledCount) ? raw.lastPulledCount : 0,
      lastPushedCount: Number.isFinite(raw.lastPushedCount) ? raw.lastPushedCount : 0,
      lastRefCount: Number.isFinite(raw.lastRefCount) ? raw.lastRefCount : 0
    };
  }

  function saveMeta(meta) {
    writeJson(META_STORAGE_KEY, meta);
  }

  function getReferenceEntries() {
    const refs = readJson(REFS_STORAGE_KEY, {}) || {};
    return Object.values(refs);
  }

  /* -------------------- Status Notifications -------------------- */
  function getStatus() {
    const cfg = getConfig();
    const meta = loadMeta();
    return {
      status,
      errorMessage,
      configured: isConfigured(),
      enabled: cfg.enabled,
      baseUrl: cfg.baseUrl,
      hasApiKey: Boolean(cfg.apiKey),
      userId: resolveEffectiveUserId(cfg),
      customUserId: cfg.userId,
      lastSyncedAt: meta.lastSyncedAt,
      lastPulledCount: meta.lastPulledCount,
      lastPushedCount: meta.lastPushedCount,
      lastRefCount: meta.lastRefCount
    };
  }

  function emitStatus() {
    const snap = getStatus();
    listeners.forEach((fn) => {
      try {
        fn(snap);
      } catch (_) {}
    });
  }

  function setStatus(nextStatus, nextError = "") {
    status = nextStatus;
    errorMessage = nextError || "";
    emitStatus();
  }

  function onStatusChange(fn) {
    if (typeof fn !== "function") return () => {};
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function formatRelativeTime(ts) {
    if (!ts || !Number.isFinite(ts)) return "Never";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 10) return "Just now";
    if (diffSec < 60) return `${diffSec}s ago`;
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
  }

  /* -------------------- ID & Value Helpers -------------------- */
  function fnv1aHex(input) {
    let hash = 0x811c9dc5;
    const str = String(input || "");
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  function makeScopedEntryId(userId, moduleId, entryType, rawKey) {
    const tag = fnv1aHex(userId);
    const cleanedKey = String(rawKey || "")
      .trim()
      .replace(SAFE_ID_CHARS, "_")
      .slice(0, 64);
    const keyPart = cleanedKey && cleanedKey !== String(rawKey || "").trim()
      ? `${cleanedKey}_${fnv1aHex(rawKey).slice(0, 6)}`
      : cleanedKey || fnv1aHex(`${moduleId}:${entryType}`);
    const id = `u_${tag}:${moduleId}:${entryType}:${keyPart}`;
    return id.slice(0, 128);
  }

  function posInt(value) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function nonNegInt(value) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  function finiteNum(value, fallback = 0) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function optFiniteNum(value) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function clampStr(value, maxLen, fallback = "") {
    const str = String(value ?? "").trim();
    if (!str) return fallback;
    return str.slice(0, maxLen);
  }

  function isPlainObject(val) {
    return Boolean(val && typeof val === "object" && !Array.isArray(val));
  }

  /* -------------------- State <-> D1 Entries Mappers -------------------- */
  function extractEntriesFromState(state, userId) {
    const entries = [];
    const mods = isPlainObject(state?.modules) ? state.modules : {};

    // 1. Physical Chemistry (pchem)
    const pchem = isPlainObject(mods.pchem) ? mods.pchem : {};
    const pinnedCalcs = Array.isArray(pchem.pinnedCalcs) ? pchem.pinnedCalcs : [];
    for (const calc of pinnedCalcs) {
      if (!isPlainObject(calc) || !calc.id) continue;
      const updatedAt = posInt(calc.updatedAt);
      if (!updatedAt) continue;
      const deletedAt = posInt(calc.deletedAt) || null;
      const calcId = clampStr(calc.id, 64);
      if (!calcId) continue;
      entries.push({
        id: makeScopedEntryId(userId, "pchem", "pinned_calc", calcId),
        module_id: "pchem",
        entry_type: "pinned_calc",
        title: clampStr(calc.title, 200, "Pinned Calculation"),
        updated_at: updatedAt,
        deleted_at: deletedAt,
        payload: {
          calc_id: calcId,
          calcType: clampStr(calc.calcType, 40, "stoichiometry"),
          title: clampStr(calc.title, 100, "Pinned Calculation"),
          inputs: isPlainObject(calc.inputs) ? calc.inputs : {},
          units: isPlainObject(calc.units) ? calc.units : {},
          resultSummary: String(calc.resultSummary ?? "").slice(0, 400),
          note: String(calc.note ?? "").slice(0, 1000),
          createdAt: nonNegInt(calc.createdAt)
        }
      });
    }

    const customConstants = isPlainObject(pchem.customConstants) ? pchem.customConstants : {};
    for (const [key, item] of Object.entries(customConstants)) {
      if (!isPlainObject(item)) continue;
      const updatedAt = posInt(item.updatedAt);
      if (!updatedAt) continue;
      const deletedAt = posInt(item.deletedAt) || null;
      const constId = clampStr(item.id || key, 64);
      if (!constId) continue;
      entries.push({
        id: makeScopedEntryId(userId, "pchem", "custom_constant", constId),
        module_id: "pchem",
        entry_type: "custom_constant",
        title: clampStr(item.name || constId, 200, constId),
        updated_at: updatedAt,
        deleted_at: deletedAt,
        payload: {
          constant_id: constId,
          name: clampStr(item.name || constId, 80, constId),
          kind: clampStr(item.kind, 32, "reagent"),
          formula: String(item.formula ?? "").slice(0, 80),
          value: finiteNum(item.value, 0),
          unit: String(item.unit ?? "").slice(0, 24)
        }
      });
    }

    // 2. Organic Mechanisms (orgo)
    const orgo = isPlainObject(mods.orgo) ? mods.orgo : {};
    const deckProgress = isPlainObject(orgo.deckProgress) ? orgo.deckProgress : {};
    for (const [cardIdRaw, prog] of Object.entries(deckProgress)) {
      if (!isPlainObject(prog)) continue;
      const updatedAt = posInt(prog.updatedAt);
      if (!updatedAt) continue;
      const cardId = clampStr(cardIdRaw, 80);
      if (!cardId) continue;
      const bestTimeMs = posInt(prog.bestTimeMs) || null;
      entries.push({
        id: makeScopedEntryId(userId, "orgo", "deck_progress", cardId),
        module_id: "orgo",
        entry_type: "deck_progress",
        title: clampStr(`Progress · ${cardId}`, 200, cardId),
        updated_at: updatedAt,
        deleted_at: null,
        payload: {
          card_id: cardId,
          attempts: nonNegInt(prog.attempts),
          firstTryPasses: nonNegInt(prog.firstTryPasses),
          completions: nonNegInt(prog.completions),
          bestTimeMs
        }
      });
    }

    const sm2Schedule = isPlainObject(orgo.sm2Schedule) ? orgo.sm2Schedule : {};
    for (const [cardIdRaw, sched] of Object.entries(sm2Schedule)) {
      if (!isPlainObject(sched)) continue;
      const updatedAt = posInt(sched.updatedAt);
      if (!updatedAt) continue;
      const cardId = clampStr(cardIdRaw, 80);
      if (!cardId) continue;
      const easeFactor = Math.min(10, Math.max(1.3, finiteNum(sched.easeFactor, 2.5)));
      entries.push({
        id: makeScopedEntryId(userId, "orgo", "sm2_schedule", cardId),
        module_id: "orgo",
        entry_type: "sm2_schedule",
        title: clampStr(`SM-2 · ${cardId}`, 200, cardId),
        updated_at: updatedAt,
        deleted_at: null,
        payload: {
          card_id: cardId,
          easeFactor,
          intervalDays: nonNegInt(sched.intervalDays),
          repetitions: nonNegInt(sched.repetitions),
          dueDate: String(sched.dueDate ?? "").slice(0, 32),
          lastReviewedAt: nonNegInt(sched.lastReviewedAt)
        }
      });
    }

    // 3. Lab Reading Scanner (lab-scan)
    const lab = isPlainObject(mods.lab) ? mods.lab : {};
    const readings = Array.isArray(lab.readings) ? lab.readings : [];
    for (const r of readings) {
      if (!isPlainObject(r) || !r.id) continue;
      const updatedAt = posInt(r.updatedAt);
      if (!updatedAt) continue;
      const deletedAt = posInt(r.deletedAt) || null;
      const readingId = clampStr(r.id, 64);
      if (!readingId) continue;
      const val = finiteNum(r.value, 0);
      const unit = String(r.unit ?? "").slice(0, 16);
      const label = clampStr(r.sampleLabel || r.sessionTag || r.instrumentType, 120, "Lab reading");
      entries.push({
        id: makeScopedEntryId(userId, "lab-scan", "lab_reading", readingId),
        module_id: "lab-scan",
        entry_type: "lab_reading",
        title: clampStr(`${val}${unit ? " " + unit : ""} · ${label}`, 200, "Lab reading"),
        updated_at: updatedAt,
        deleted_at: deletedAt,
        payload: {
          reading_id: readingId,
          value: val,
          unit,
          instrumentType: String(r.instrumentType ?? "balance").slice(0, 32),
          sampleLabel: String(r.sampleLabel ?? "").slice(0, 80),
          sessionTag: String(r.sessionTag ?? "").slice(0, 80),
          wavelengthNm: optFiniteNum(r.wavelengthNm),
          tempC: optFiniteNum(r.tempC),
          source: r.source === "ocr" ? "ocr" : "manual",
          note: String(r.note ?? "").slice(0, 500),
          timestamp: nonNegInt(r.timestamp)
        }
      });
    }

    // 4. NUTRO LK (nutro — synced whenever Schema v2 state.modules.nutro contains user edits)
    const nutro = isPlainObject(mods.nutro) ? mods.nutro : {};
    const validProfiles = new Set(["lk_male_avg", "lk_female_avg"]);
    const validDiets = new Set(["non_veg", "egg_veg", "strict_veg"]);
    const validGreens = new Set(["raw_sambola", "cooked_mallung"]);
    const validPlates = new Set(["realistic", "strict_cheapest"]);
    const validRetailers = new Set(["best_mix", "cargills", "keells", "arpico"]);

    function sanitizeNutroSettingsFields(src, includeHorizon) {
      const out = {
        profileId: validProfiles.has(src?.profileId) ? src.profileId : "lk_male_avg",
        dietMode: validDiets.has(src?.dietMode) ? src.dietMode : "non_veg",
        includeDairyInStrictVeg: Boolean(src?.includeDairyInStrictVeg),
        soakedPulses: Boolean(src?.soakedPulses),
        teaCoffeeWithMeals: Boolean(src?.teaCoffeeWithMeals),
        greensPrep: validGreens.has(src?.greensPrep) ? src.greensPrep : "raw_sambola",
        plateMode: validPlates.has(src?.plateMode) ? src.plateMode : "realistic",
        retailer: validRetailers.has(src?.retailer) ? src.retailer : "best_mix"
      };
      if (includeHorizon) out.horizonDays = src?.horizonDays === 7 ? 7 : 1;
      return out;
    }

    if (isPlainObject(nutro.settings) && posInt(nutro.settings.updatedAt) > 0) {
      entries.push({
        id: makeScopedEntryId(userId, "nutro", "nutro_settings", "default"),
        module_id: "nutro",
        entry_type: "nutro_settings",
        title: "NUTRO LK Settings",
        updated_at: posInt(nutro.settings.updatedAt),
        deleted_at: null,
        payload: sanitizeNutroSettingsFields(nutro.settings, true)
      });
    }

    if (isPlainObject(nutro.customTargets) && posInt(nutro.customTargets.updatedAt) > 0) {
      entries.push({
        id: makeScopedEntryId(userId, "nutro", "nutro_targets", "default"),
        module_id: "nutro",
        entry_type: "nutro_targets",
        title: "NUTRO LK Custom Targets",
        updated_at: posInt(nutro.customTargets.updatedAt),
        deleted_at: null,
        payload: {
          kcalMin: optFiniteNum(nutro.customTargets.kcalMin) !== null ? Math.max(0, finiteNum(nutro.customTargets.kcalMin)) : null,
          kcalMax: optFiniteNum(nutro.customTargets.kcalMax) !== null ? Math.max(0, finiteNum(nutro.customTargets.kcalMax)) : null,
          digestibleProteinG: optFiniteNum(nutro.customTargets.digestibleProteinG) !== null ? Math.max(0, finiteNum(nutro.customTargets.digestibleProteinG)) : null,
          maxSodiumMg: optFiniteNum(nutro.customTargets.maxSodiumMg) !== null ? Math.max(0, finiteNum(nutro.customTargets.maxSodiumMg)) : null
        }
      });
    }

    if (isPlainObject(nutro.customConstraints) && posInt(nutro.customConstraints.updatedAt) > 0) {
      const foodMaxGrams = {};
      if (isPlainObject(nutro.customConstraints.foodMaxGrams)) {
        for (const [k, v] of Object.entries(nutro.customConstraints.foodMaxGrams)) {
          const cleanKey = clampStr(k, 64);
          if (!cleanKey) continue;
          const g = finiteNum(v, -1);
          if (g >= 0 && g <= 5000) foodMaxGrams[cleanKey] = g;
        }
      }
      entries.push({
        id: makeScopedEntryId(userId, "nutro", "nutro_constraints", "default"),
        module_id: "nutro",
        entry_type: "nutro_constraints",
        title: "NUTRO LK Constraints",
        updated_at: posInt(nutro.customConstraints.updatedAt),
        deleted_at: null,
        payload: {
          excludedFoodIds: Array.isArray(nutro.customConstraints.excludedFoodIds)
            ? nutro.customConstraints.excludedFoodIds
                .map((id) => clampStr(id, 64))
                .filter(Boolean)
                .slice(0, 200)
            : [],
          foodMaxGrams
        }
      });
    }

    const priceOverrides = isPlainObject(nutro.priceOverrides) ? nutro.priceOverrides : {};
    for (const [foodKey, ov] of Object.entries(priceOverrides)) {
      if (!isPlainObject(ov)) continue;
      const updatedAt = posInt(ov.updatedAt);
      if (!updatedAt) continue;
      const deletedAt = posInt(ov.deletedAt) || null;
      const foodId = clampStr(ov.food_id || foodKey, 64);
      if (!foodId) continue;
      entries.push({
        id: makeScopedEntryId(userId, "nutro", "price_override", foodId),
        module_id: "nutro",
        entry_type: "price_override",
        title: clampStr(`Price · ${foodId}`, 200, foodId),
        updated_at: updatedAt,
        deleted_at: deletedAt,
        payload: {
          food_id: foodId,
          purchase_unit_price_lkr: Math.max(0, Math.min(100000, finiteNum(ov.purchase_unit_price_lkr, 0))),
          lkr_per_100g_edible: Math.max(0, Math.min(100000, finiteNum(ov.lkr_per_100g_edible, 0))),
          updated_at: clampStr(ov.updated_at, 64, new Date(updatedAt).toISOString())
        }
      });
    }

    const savedPlans = Array.isArray(nutro.savedPlans) ? nutro.savedPlans : [];
    for (const plan of savedPlans) {
      if (!isPlainObject(plan) || !plan.id) continue;
      const updatedAt = posInt(plan.updatedAt);
      if (!updatedAt) continue;
      const deletedAt = posInt(plan.deletedAt) || null;
      const planId = clampStr(plan.id, 64);
      if (!planId) continue;
      const items = Array.isArray(plan.items)
        ? plan.items
            .filter((it) => isPlainObject(it) && it.foodId)
            .slice(0, 120)
            .map((it) => ({
              foodId: clampStr(it.foodId, 64),
              grams: Math.max(0, Math.min(10000, finiteNum(it.grams, 0))),
              costLkr: Math.max(0, finiteNum(it.costLkr, 0))
            }))
        : [];
      const st = isPlainObject(plan.summaryTotals) ? plan.summaryTotals : {};
      entries.push({
        id: makeScopedEntryId(userId, "nutro", "saved_plan", planId),
        module_id: "nutro",
        entry_type: "saved_plan",
        title: clampStr(plan.name, 200, "Saved meal plan"),
        updated_at: updatedAt,
        deleted_at: deletedAt,
        payload: {
          plan_id: planId,
          name: clampStr(plan.name, 80, "Saved meal plan"),
          createdAt: nonNegInt(plan.createdAt),
          settingsSnapshot: sanitizeNutroSettingsFields(plan.settingsSnapshot, false),
          horizonDays: plan.horizonDays === 7 ? 7 : 1,
          totalCostLkr: Math.max(0, finiteNum(plan.totalCostLkr, 0)),
          items,
          summaryTotals: {
            kcal: Math.max(0, finiteNum(st.kcal, 0)),
            digestibleProteinG: Math.max(0, finiteNum(st.digestibleProteinG, 0)),
            absorbedIronMg: Math.max(0, finiteNum(st.absorbedIronMg, 0)),
            absorbedCalciumMg: Math.max(0, finiteNum(st.absorbedCalciumMg, 0))
          }
        }
      });
    }

    return entries;
  }

  function applyRemoteEntriesToPatch(remoteEntries) {
    const patchModules = {
      pchem: { pinnedCalcs: [], customConstants: {} },
      orgo: { deckProgress: {}, sm2Schedule: {} },
      lab: { readings: [] },
      nutro: { priceOverrides: {}, savedPlans: [] }
    };
    const referenceEntries = [];
    let hasModuleChanges = false;

    for (const row of remoteEntries) {
      if (!isPlainObject(row) || !isPlainObject(row.payload)) continue;
      const p = row.payload;
      const key = `${row.module_id}:${row.entry_type}`;
      const updatedAt = posInt(row.updated_at);
      const deletedAt = posInt(row.deleted_at) || null;
      if (!updatedAt) continue;

      if (key === "pchem:pinned_calc" && p.calc_id) {
        patchModules.pchem.pinnedCalcs.push({
          id: p.calc_id,
          calcType: p.calcType,
          title: p.title || row.title,
          inputs: isPlainObject(p.inputs) ? p.inputs : {},
          units: isPlainObject(p.units) ? p.units : {},
          resultSummary: p.resultSummary || "",
          note: p.note || "",
          createdAt: nonNegInt(p.createdAt),
          updatedAt,
          deletedAt
        });
        hasModuleChanges = true;
      } else if (key === "pchem:custom_constant" && p.constant_id) {
        patchModules.pchem.customConstants[p.constant_id] = {
          id: p.constant_id,
          name: p.name || row.title,
          kind: p.kind || "reagent",
          formula: p.formula || "",
          value: finiteNum(p.value, 0),
          unit: p.unit || "",
          updatedAt,
          deletedAt
        };
        hasModuleChanges = true;
      } else if (key === "orgo:deck_progress" && p.card_id) {
        patchModules.orgo.deckProgress[p.card_id] = {
          attempts: nonNegInt(p.attempts),
          firstTryPasses: nonNegInt(p.firstTryPasses),
          completions: nonNegInt(p.completions),
          bestTimeMs: posInt(p.bestTimeMs) || null,
          updatedAt
        };
        hasModuleChanges = true;
      } else if (key === "orgo:sm2_schedule" && p.card_id) {
        patchModules.orgo.sm2Schedule[p.card_id] = {
          easeFactor: finiteNum(p.easeFactor, 2.5),
          intervalDays: nonNegInt(p.intervalDays),
          repetitions: nonNegInt(p.repetitions),
          dueDate: String(p.dueDate || ""),
          lastReviewedAt: nonNegInt(p.lastReviewedAt),
          updatedAt
        };
        hasModuleChanges = true;
      } else if (key === "lab-scan:lab_reading" && p.reading_id) {
        patchModules.lab.readings.push({
          id: p.reading_id,
          value: finiteNum(p.value, 0),
          unit: p.unit || "",
          instrumentType: p.instrumentType || "balance",
          sampleLabel: p.sampleLabel || "",
          sessionTag: p.sessionTag || "",
          wavelengthNm: optFiniteNum(p.wavelengthNm),
          tempC: optFiniteNum(p.tempC),
          source: p.source === "ocr" ? "ocr" : "manual",
          note: p.note || "",
          timestamp: nonNegInt(p.timestamp),
          updatedAt,
          deletedAt
        });
        hasModuleChanges = true;
      } else if (key === "nutro:nutro_settings") {
        patchModules.nutro.settings = { ...p, updatedAt };
        hasModuleChanges = true;
      } else if (key === "nutro:nutro_targets") {
        patchModules.nutro.customTargets = { ...p, updatedAt };
        hasModuleChanges = true;
      } else if (key === "nutro:nutro_constraints") {
        patchModules.nutro.customConstraints = { ...p, updatedAt };
        hasModuleChanges = true;
      } else if (key === "nutro:price_override" && p.food_id) {
        patchModules.nutro.priceOverrides[p.food_id] = {
          food_id: p.food_id,
          purchase_unit_price_lkr: finiteNum(p.purchase_unit_price_lkr, 0),
          lkr_per_100g_edible: finiteNum(p.lkr_per_100g_edible, 0),
          updated_at: p.updated_at || new Date(updatedAt).toISOString(),
          updatedAt,
          deletedAt
        };
        hasModuleChanges = true;
      } else if (key === "nutro:saved_plan" && p.plan_id) {
        patchModules.nutro.savedPlans.push({
          id: p.plan_id,
          name: p.name || row.title,
          createdAt: nonNegInt(p.createdAt),
          updatedAt,
          deletedAt,
          settingsSnapshot: p.settingsSnapshot || {},
          horizonDays: p.horizonDays === 7 ? 7 : 1,
          totalCostLkr: finiteNum(p.totalCostLkr, 0),
          items: Array.isArray(p.items) ? p.items : [],
          summaryTotals: p.summaryTotals || {}
        });
        hasModuleChanges = true;
      } else {
        // Non-slice structured lab log entries (e.g. titration, yield_calc, meal_log, scan_note)
        referenceEntries.push(row);
      }
    }

    return { patchModules, referenceEntries, hasModuleChanges };
  }

  /* -------------------- HTTP Client -------------------- */
  async function parseResponseBody(res) {
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (_) {
      return { error: text };
    }
  }

  async function apiFetch(path, options = {}, cfgOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.baseUrl) throw new Error("Worker URL is not configured.");
    const headers = {
      ...(options.headers || {})
    };
    if (cfg.apiKey) headers["X-API-Key"] = cfg.apiKey;
    const uid = options.userId || resolveEffectiveUserId(cfg);
    if (uid) headers["X-User-Id"] = uid;
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(`${cfg.baseUrl}${path}`, {
      ...options,
      headers
    });
    const body = await parseResponseBody(res);
    return { res, body };
  }

  async function testConnection(cfgOverride = null) {
    const cfg = cfgOverride
      ? {
          baseUrl: normalizeBaseUrl(cfgOverride.baseUrl),
          apiKey: String(cfgOverride.apiKey || "").trim(),
          userId: String(cfgOverride.userId || "").trim(),
          enabled: true
        }
      : getConfig();

    if (!cfg.baseUrl) throw new Error("Enter a valid Worker URL.");
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      throw new Error("You are offline.");
    }

    const health = await apiFetch("/api/health", { method: "GET" }, cfg);
    if (!health.res.ok || !health.body?.ok) {
      throw new Error(health.body?.error || `Health check failed (${health.res.status})`);
    }

    if (!cfg.apiKey) {
      return { ok: true, authChecked: false, health: health.body };
    }

    const authProbe = await apiFetch("/api/entries?since=0&limit=1", { method: "GET" }, cfg);
    if (authProbe.res.status === 401) {
      throw new Error("Worker reachable, but API key was rejected (401).");
    }
    if (!authProbe.res.ok) {
      throw new Error(authProbe.body?.error || `Auth probe failed (${authProbe.res.status})`);
    }

    return {
      ok: true,
      authChecked: true,
      userId: authProbe.body?.user_id || resolveEffectiveUserId(cfg),
      health: health.body
    };
  }

  async function lookupCompounds(query = "", { limit = 20, offset = 0 } = {}) {
    const q = String(query || "").trim();
    const cache = readJson(COMPOUNDS_CACHE_KEY, {}) || {};
    const searchCache = () => {
      const low = q.toLowerCase();
      const all = Object.values(cache);
      const hits = !low
        ? all
        : all.filter(c =>
            String(c?.formula || "").toLowerCase() === low ||
            String(c?.cas_number || "").toLowerCase() === low ||
            String(c?.iupac_name || "").toLowerCase().startsWith(low) ||
            String(c?.formula || "").toLowerCase().includes(low)
          );
      return { items: hits.slice(offset, offset + limit), cached: true, has_more: false };
    };

    if (!isConfigured() || (typeof navigator !== "undefined" && !navigator.onLine)) {
      const cached = searchCache();
      if (cached.items.length > 0) return cached;
      if (!isConfigured()) throw new Error("Configure Cloudflare D1 Sync first.");
      return cached;
    }

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("limit", String(Math.min(50, Math.max(1, Number(limit) || 20))));
    params.set("offset", String(Math.max(0, Number(offset) || 0)));
    try {
      const { res, body } = await apiFetch(`/api/compounds?${params.toString()}`, { method: "GET" });
      if (!res.ok) throw new Error(body?.error || `Compounds lookup failed (${res.status})`);
      if (Array.isArray(body?.items)) {
        for (const item of body.items) {
          if (item?.id) cache[item.id] = item;
        }
        writeJson(COMPOUNDS_CACHE_KEY, cache);
      }
      return body;
    } catch (err) {
      const cached = searchCache();
      if (cached.items.length > 0) return cached;
      throw err;
    }
  }

  async function lookupFoods(query = "", { category = "", limit = 20, offset = 0 } = {}) {
    if (!isConfigured()) throw new Error("Configure Cloudflare D1 Sync first.");
    const params = new URLSearchParams();
    if (query) params.set("q", String(query));
    if (category) params.set("category", String(category));
    params.set("limit", String(Math.min(50, Math.max(1, Number(limit) || 20))));
    params.set("offset", String(Math.max(0, Number(offset) || 0)));
    const { res, body } = await apiFetch(`/api/foods?${params.toString()}`, { method: "GET" });
    if (!res.ok) throw new Error(body?.error || `Foods lookup failed (${res.status})`);
    return body;
  }

  /* -------------------- Delta Sync Engine -------------------- */
  async function pullAllSince(cfg, userId, initialSince) {
    const items = [];
    let offset = 0;
    let maxUpdatedAt = initialSince;

    for (let page = 0; page < 40; page++) {
      const qs = new URLSearchParams({
        since: String(initialSince),
        limit: String(PULL_LIMIT),
        offset: String(offset)
      });
      const { res, body } = await apiFetch(`/api/entries?${qs.toString()}`, { method: "GET", userId }, cfg);
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid D1 API key (401 Unauthorized).");
        throw new Error(body?.error || `D1 pull failed (${res.status})`);
      }
      const batch = Array.isArray(body?.items) ? body.items : [];
      for (const row of batch) {
        items.push(row);
        const ts = posInt(row?.updated_at);
        if (ts > maxUpdatedAt) maxUpdatedAt = ts;
      }
      if (!body?.has_more || batch.length === 0) break;
      offset += batch.length;
    }

    return { items, maxUpdatedAt };
  }

  async function pushEntriesInBatches(cfg, userId, entries) {
    let applied = 0;
    let skipped = 0;
    const syncedMap = {};

    for (let i = 0; i < entries.length; i += PUSH_BATCH_SIZE) {
      const chunk = entries.slice(i, i + PUSH_BATCH_SIZE);
      const { res, body } = await apiFetch(
        "/api/entries/sync",
        {
          method: "POST",
          userId,
          body: JSON.stringify({ entries: chunk })
        },
        cfg
      );
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid D1 API key (401 Unauthorized).");
        const firstIssue = Array.isArray(body?.issues) && body.issues[0]
          ? ` (${body.issues[0].path}: ${body.issues[0].message})`
          : "";
        throw new Error((body?.error || `D1 push failed (${res.status})`) + firstIssue);
      }

      applied += Number(body?.applied) || 0;
      skipped += Number(body?.skipped) || 0;
      for (const entry of chunk) {
        syncedMap[entry.id] = entry.updated_at;
      }
    }

    return { applied, skipped, syncedMap };
  }

  /* -------------------- Full-App Shell Sync (shell_entries) -------------------- */
  function extractShellEntriesFromState(state, userId) {
    const entries = [];
    if (!isPlainObject(state)) return entries;

    if (isPlainObject(state.settings) && posInt(state.settings.updatedAt) > 0) {
      entries.push({
        id: makeScopedEntryId(userId, "shell", "setting", "default"),
        entity_type: "setting",
        title: clampStr(state.settings.name, 200, "Stoich Settings"),
        updated_at: posInt(state.settings.updatedAt),
        deleted_at: null,
        payload: { ...state.settings }
      });
    }

    const pushArray = (arr, entityType, labelFn) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!isPlainObject(item) || !item.id) continue;
        const ts = posInt(item.updatedAt);
        if (!ts) continue;
        entries.push({
          id: makeScopedEntryId(userId, "shell", entityType, String(item.id)),
          entity_type: entityType,
          title: clampStr(labelFn(item), 200, entityType),
          updated_at: ts,
          deleted_at: posInt(item.deletedAt) || null,
          payload: { ...item }
        });
      }
    };

    pushArray(state.habits, "habit", (h) => h.name || "Habit");
    pushArray(state.todos, "todo", (t) => t.text || "Task");
    pushArray(state.routines, "routine", (r) => r.name || "Routine");
    pushArray(state.reminders, "reminder", (r) => r.task || "Reminder");
    pushArray(state.experiments, "experiment", (e) => e.title || "Experiment");

    if (isPlainObject(state.journal)) {
      for (const [dayKey, entry] of Object.entries(state.journal)) {
        if (!isPlainObject(entry)) continue;
        const ts = posInt(entry.updatedAt);
        if (!ts) continue;
        entries.push({
          id: makeScopedEntryId(userId, "shell", "journal", dayKey),
          entity_type: "journal",
          title: clampStr(`Lab Note · ${dayKey}`, 200, dayKey),
          updated_at: ts,
          deleted_at: null,
          payload: { ...entry, _dayKey: dayKey }
        });
      }
    }

    return entries;
  }

  function applyRemoteShellEntriesToPatch(remoteRows, baseState) {
    const patch = {
      settings: baseState?.settings,
      habits: [],
      todos: [],
      routines: [],
      reminders: [],
      experiments: [],
      journal: {}
    };
    let hasChanges = false;
    for (const row of remoteRows) {
      if (!isPlainObject(row) || !isPlainObject(row.payload)) continue;
      const p = row.payload;
      const ts = posInt(row.updated_at);
      if (!ts) continue;
      hasChanges = true;
      if (row.entity_type === "setting") {
        patch.settings = { ...p, updatedAt: ts };
      } else if (row.entity_type === "habit" && p.id) {
        patch.habits.push({ ...p, updatedAt: ts, deletedAt: posInt(row.deleted_at) || null });
      } else if (row.entity_type === "todo" && p.id) {
        patch.todos.push({ ...p, updatedAt: ts, deletedAt: posInt(row.deleted_at) || null });
      } else if (row.entity_type === "routine" && p.id) {
        patch.routines.push({ ...p, updatedAt: ts, deletedAt: posInt(row.deleted_at) || null });
      } else if (row.entity_type === "reminder" && p.id) {
        patch.reminders.push({ ...p, updatedAt: ts, deletedAt: posInt(row.deleted_at) || null });
      } else if (row.entity_type === "experiment" && p.id) {
        patch.experiments.push({ ...p, updatedAt: ts, deletedAt: posInt(row.deleted_at) || null });
      } else if (row.entity_type === "journal" && p._dayKey) {
        const clean = { ...p, updatedAt: ts };
        delete clean._dayKey;
        patch.journal[p._dayKey] = clean;
      }
    }
    return { patch, hasChanges };
  }

  async function pullAllShellSince(cfg, userId, initialSince) {
    const items = [];
    let offset = 0;
    let maxUpdatedAt = initialSince;
    for (let page = 0; page < 40; page++) {
      const qs = new URLSearchParams({
        since: String(initialSince),
        limit: String(PULL_LIMIT),
        offset: String(offset)
      });
      const { res, body } = await apiFetch(`/api/shell?${qs.toString()}`, { method: "GET", userId }, cfg);
      if (res.status === 404) return { items: [], maxUpdatedAt: initialSince, unavailable: true };
      if (!res.ok) throw new Error(body?.error || `Shell pull failed (${res.status})`);
      const batch = Array.isArray(body?.items) ? body.items : [];
      for (const row of batch) {
        items.push(row);
        const ts = posInt(row?.updated_at);
        if (ts > maxUpdatedAt) maxUpdatedAt = ts;
      }
      if (!body?.has_more || batch.length === 0) break;
      offset += batch.length;
    }
    return { items, maxUpdatedAt, unavailable: false };
  }

  async function pushShellInBatches(cfg, userId, entries) {
    let applied = 0;
    let skipped = 0;
    const syncedMap = {};
    for (let i = 0; i < entries.length; i += PUSH_BATCH_SIZE) {
      const chunk = entries.slice(i, i + PUSH_BATCH_SIZE);
      const { res, body } = await apiFetch(
        "/api/shell/sync",
        {
          method: "POST",
          userId,
          body: JSON.stringify({ entries: chunk })
        },
        cfg
      );
      if (res.status === 404) return { applied: 0, skipped: 0, syncedMap: {} };
      if (!res.ok) throw new Error(body?.error || `Shell push failed (${res.status})`);
      applied += Number(body?.applied) || 0;
      skipped += Number(body?.skipped) || 0;
      for (const e of chunk) syncedMap[e.id] = e.updated_at;
    }
    return { applied, skipped, syncedMap };
  }

  function getDirtySummary() {
    const empty = { pchem: 0, orgo: 0, lab: 0, nutro: 0, shell: 0, photos: 0, total: 0 };
    if (typeof appHooks.getState !== "function") return empty;
    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const scopeKey = getScopeKey(cfg);
    const meta = loadMeta();
    const pushed = isPlainObject(meta.pushed[scopeKey]) ? meta.pushed[scopeKey] : {};
    const st = appHooks.getState();

    const modEntries = extractEntriesFromState(st, userId);
    for (const e of modEntries) {
      if (e.updated_at > posInt(pushed[e.id])) {
        if (e.module_id === "pchem") empty.pchem++;
        else if (e.module_id === "orgo") empty.orgo++;
        else if (e.module_id === "lab-scan") empty.lab++;
        else if (e.module_id === "nutro") empty.nutro++;
      }
    }
    const shellEntries = extractShellEntriesFromState(st, userId);
    for (const e of shellEntries) {
      if (e.updated_at > posInt(pushed[e.id])) empty.shell++;
    }
    empty.photos = lastKnownPendingPhotos;
    empty.total = empty.pchem + empty.orgo + empty.lab + empty.nutro + empty.shell + empty.photos;
    return empty;
  }

  /* -------------------- Offline R2 Photo Vault (IndexedDB) -------------------- */
  let lastKnownPendingPhotos = 0;

  function emitPhotosChange() {
    photoListeners.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  }

  function onPhotosChange(fn) {
    if (typeof fn !== "function") return () => {};
    photoListeners.add(fn);
    return () => photoListeners.delete(fn);
  }

  function openPhotoDb() {
    if (photoDbPromise) return photoDbPromise;
    if (typeof indexedDB === "undefined") {
      return Promise.reject(new Error("IndexedDB unavailable"));
    }
    photoDbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(PHOTO_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PHOTO_STORE)) {
          const store = db.createObjectStore(PHOTO_STORE, { keyPath: "id" });
          store.createIndex("target", ["targetType", "targetId"], { unique: false });
          store.createIndex("updatedAt", "updatedAt", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        photoDbPromise = null;
        reject(req.error || new Error("Could not open photo database"));
      };
    });
    return photoDbPromise;
  }

  function idbGetAllPhotos() {
    return openPhotoDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(PHOTO_STORE, "readonly");
          const req = tx.objectStore(PHOTO_STORE).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function idbGetPhoto(id) {
    return openPhotoDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(PHOTO_STORE, "readonly");
          const req = tx.objectStore(PHOTO_STORE).get(id);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        })
    );
  }

  function idbPutPhoto(record) {
    return openPhotoDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(PHOTO_STORE, "readwrite");
          const req = tx.objectStore(PHOTO_STORE).put(record);
          req.onsuccess = () => resolve(record);
          req.onerror = () => reject(req.error);
        })
    );
  }

  async function refreshPendingPhotoCount() {
    try {
      const all = await idbGetAllPhotos();
      lastKnownPendingPhotos = all.filter((r) => !r.uploaded).length;
    } catch (_) {
      lastKnownPendingPhotos = 0;
    }
    return lastKnownPendingPhotos;
  }

  function stripPhotoRecord(rec) {
    return {
      id: rec.id,
      targetType: rec.targetType,
      targetId: rec.targetId,
      mimeType: rec.mimeType,
      sizeBytes: rec.sizeBytes || 0,
      width: rec.width || null,
      height: rec.height || null,
      ocrText: rec.ocrText || "",
      caption: rec.caption || "",
      thumbDataUrl: rec.thumbDataUrl || "",
      hasLocalBlob: Boolean(rec.blob),
      uploaded: Boolean(rec.uploaded),
      updatedAt: rec.updatedAt || 0,
      deletedAt: rec.deletedAt || null
    };
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not decode image"));
      img.src = src;
    });
  }

  function canvasToBlob(canvas, mimeType, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Image compression failed"));
        },
        mimeType,
        quality
      );
    });
  }

  async function compressSourceToPhoto(source, { maxDim = PHOTO_MAX_DIM, quality = PHOTO_QUALITY } = {}) {
    let drawSource = null;
    let srcW = 0;
    let srcH = 0;
    let revokeUrl = null;

    try {
      if (typeof HTMLCanvasElement !== "undefined" && source instanceof HTMLCanvasElement) {
        drawSource = source;
        srcW = source.width;
        srcH = source.height;
      } else if (typeof Blob !== "undefined" && source instanceof Blob) {
        revokeUrl = URL.createObjectURL(source);
        const img = await loadImageElement(revokeUrl);
        drawSource = img;
        srcW = img.naturalWidth || img.width;
        srcH = img.naturalHeight || img.height;
      } else if (typeof source === "string" && source.startsWith("data:")) {
        const img = await loadImageElement(source);
        drawSource = img;
        srcW = img.naturalWidth || img.width;
        srcH = img.naturalHeight || img.height;
      } else {
        throw new Error("Unsupported image source");
      }

      if (!srcW || !srcH) throw new Error("Invalid image dimensions");

      const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
      const width = Math.max(1, Math.round(srcW * scale));
      const height = Math.max(1, Math.round(srcH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas unavailable");
      ctx.drawImage(drawSource, 0, 0, width, height);

      const mimeType = "image/jpeg";
      const blob = await canvasToBlob(canvas, mimeType, quality);

      const thumbScale = Math.min(1, PHOTO_THUMB_DIM / Math.max(width, height));
      const tw = Math.max(1, Math.round(width * thumbScale));
      const th = Math.max(1, Math.round(height * thumbScale));
      const tCanvas = document.createElement("canvas");
      tCanvas.width = tw;
      tCanvas.height = th;
      const tCtx = tCanvas.getContext("2d");
      let thumbDataUrl = "";
      if (tCtx) {
        tCtx.drawImage(canvas, 0, 0, tw, th);
        thumbDataUrl = tCanvas.toDataURL("image/jpeg", 0.6);
      }

      return { blob, mimeType, sizeBytes: blob.size, width, height, thumbDataUrl };
    } finally {
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    }
  }

  function makeScanId() {
    const rand = typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 10);
    return `scn_${Date.now().toString(36)}_${rand}`;
  }

  async function uploadPhotoRecord(record, cfgOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.enabled || !cfg.baseUrl || !cfg.apiKey) return { skipped: true };
    if (!record || !record.blob) return { skipped: true };
    const userId = resolveEffectiveUserId(cfg);
    const form = new FormData();
    const ext = record.mimeType === "image/png" ? "png" : record.mimeType === "image/webp" ? "webp" : "jpg";
    form.append("file", record.blob, `${record.id}.${ext}`);
    form.append("id", record.id);
    form.append("target_type", record.targetType);
    form.append("target_id", record.targetId);
    if (record.width) form.append("width", String(record.width));
    if (record.height) form.append("height", String(record.height));
    if (record.ocrText) form.append("ocr_text", String(record.ocrText).slice(0, 4000));
    if (record.caption) form.append("caption", String(record.caption).slice(0, 240));
    form.append("updated_at", String(record.updatedAt));

    const { res, body } = await apiFetch(
      "/api/scans",
      { method: "POST", userId, body: form },
      cfg
    );
    if (res.status === 404 || res.status === 503) {
      return { unavailable: true, error: body?.error || "R2 photo vault not enabled on Worker" };
    }
    if (!res.ok) {
      throw new Error(body?.error || `Photo upload failed (${res.status})`);
    }
    const updated = { ...record, uploaded: true };
    await idbPutPhoto(updated);
    return { uploaded: true, item: body?.item || null };
  }

  async function deleteRemotePhoto(id, cfgOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.enabled || !cfg.baseUrl || !cfg.apiKey) return { skipped: true };
    const userId = resolveEffectiveUserId(cfg);
    const { res, body } = await apiFetch(
      `/api/scans/${encodeURIComponent(id)}`,
      { method: "DELETE", userId },
      cfg
    );
    if (res.status === 404 || res.status === 503) {
      return { ok: true, unavailable: res.status === 503 };
    }
    if (!res.ok) {
      throw new Error(body?.error || `Photo delete failed (${res.status})`);
    }
    return { ok: true };
  }

  async function saveScanPhoto({ id, targetType, targetId, source, ocrText = "", caption = "" } = {}) {
    if (!targetType || !targetId || !source) {
      throw new Error("targetType, targetId, and image source are required");
    }
    const compressed = await compressSourceToPhoto(source);
    const now = Date.now();
    const record = {
      id: id || makeScanId(),
      targetType: String(targetType),
      targetId: String(targetId),
      mimeType: compressed.mimeType,
      sizeBytes: compressed.sizeBytes,
      width: compressed.width,
      height: compressed.height,
      ocrText: String(ocrText || "").slice(0, 4000),
      caption: String(caption || "").slice(0, 240),
      blob: compressed.blob,
      thumbDataUrl: compressed.thumbDataUrl,
      uploaded: false,
      updatedAt: now,
      deletedAt: null
    };
    await idbPutPhoto(record);
    await refreshPendingPhotoCount();
    emitPhotosChange();

    // Best-effort background upload if configured & online
    let remoteStatus = "local_only";
    if (isConfigured() && (typeof navigator === "undefined" || navigator.onLine)) {
      try {
        const res = await uploadPhotoRecord(record);
        if (res.uploaded) remoteStatus = "uploaded";
        else if (res.unavailable) remoteStatus = "vault_unavailable";
        await refreshPendingPhotoCount();
        emitPhotosChange();
      } catch (_) {
        remoteStatus = "queued";
      }
    }
    return { ...stripPhotoRecord(record), remoteStatus };
  }

  async function listScanPhotos({ targetType, targetId } = {}) {
    try {
      const all = await idbGetAllPhotos();
      return all
        .filter((r) => !r.deletedAt)
        .filter((r) => (!targetType || r.targetType === targetType) && (!targetId || r.targetId === targetId))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
        .map(stripPhotoRecord);
    } catch (_) {
      return [];
    }
  }

  async function listAllScanPhotosMap() {
    const map = {};
    try {
      const all = await idbGetAllPhotos();
      for (const rec of all) {
        if (rec.deletedAt) continue;
        const key = `${rec.targetType}:${rec.targetId}`;
        if (!map[key]) map[key] = [];
        map[key].push(stripPhotoRecord(rec));
      }
      for (const list of Object.values(map)) {
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      }
    } catch (_) {}
    return map;
  }

  async function getScanPhotoObjectUrl(id) {
    const rec = await idbGetPhoto(id);
    if (!rec || rec.deletedAt) throw new Error("Photo not found");
    if (rec.blob) {
      const url = URL.createObjectURL(rec.blob);
      return { url, revoke: () => URL.revokeObjectURL(url), record: stripPhotoRecord(rec) };
    }
    if (!isConfigured() || (typeof navigator !== "undefined" && !navigator.onLine)) {
      if (rec.thumbDataUrl) {
        return { url: rec.thumbDataUrl, revoke: () => {}, record: stripPhotoRecord(rec), isThumbOnly: true };
      }
      throw new Error("Offline — full photo not cached locally");
    }
    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const res = await fetch(`${cfg.baseUrl}/api/scans/${encodeURIComponent(id)}`, {
      method: "GET",
      headers: {
        "X-API-Key": cfg.apiKey,
        "X-User-Id": userId
      }
    });
    if (!res.ok) throw new Error(`Could not fetch photo (${res.status})`);
    const blob = await res.blob();
    let thumbDataUrl = rec.thumbDataUrl || "";
    if (!thumbDataUrl) {
      try {
        const compressed = await compressSourceToPhoto(blob, { maxDim: PHOTO_MAX_DIM, quality: PHOTO_QUALITY });
        thumbDataUrl = compressed.thumbDataUrl;
      } catch (_) {}
    }
    await idbPutPhoto({ ...rec, blob, thumbDataUrl, uploaded: true });
    emitPhotosChange();
    const url = URL.createObjectURL(blob);
    return { url, revoke: () => URL.revokeObjectURL(url), record: stripPhotoRecord({ ...rec, blob, thumbDataUrl }) };
  }

  async function deleteScanPhoto(id) {
    const rec = await idbGetPhoto(id);
    if (!rec) return { ok: false };
    const now = Math.max(Date.now(), (rec.updatedAt || 0) + 1);
    const tomb = { ...rec, blob: null, thumbDataUrl: "", deletedAt: now, updatedAt: now, uploaded: false };
    await idbPutPhoto(tomb);
    await refreshPendingPhotoCount();
    emitPhotosChange();

    if (isConfigured() && (typeof navigator === "undefined" || navigator.onLine)) {
      try {
        await deleteRemotePhoto(id);
        await idbPutPhoto({ ...tomb, uploaded: true });
        await refreshPendingPhotoCount();
      } catch (_) {
        // Retry on next syncScanPhotos
      }
    }
    return { ok: true };
  }

  async function syncScanPhotos(cfgOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.enabled || !cfg.baseUrl || !cfg.apiKey) return { skipped: true };
    if (typeof navigator !== "undefined" && !navigator.onLine) return { offline: true };

    const userId = resolveEffectiveUserId(cfg);
    const scopeKey = `${getScopeKey(cfg)}#scans`;
    const meta = loadMeta();
    const since = nonNegInt(meta.cursors[scopeKey] || 0);
    let pulled = 0;
    let pushed = 0;
    let deleted = 0;

    // 1. Pull metadata delta
    let offset = 0;
    let maxTs = since;
    for (let page = 0; page < 20; page++) {
      const qs = new URLSearchParams({
        since: String(since),
        limit: String(PULL_LIMIT),
        offset: String(offset)
      });
      const { res, body } = await apiFetch(`/api/scans?${qs.toString()}`, { method: "GET", userId }, cfg);
      if (res.status === 404 || res.status === 503) {
        return { unavailable: true, pulled: 0, pushed: 0, deleted: 0 };
      }
      if (!res.ok) throw new Error(body?.error || `Scan list failed (${res.status})`);
      const items = Array.isArray(body?.items) ? body.items : [];
      for (const row of items) {
        const ts = posInt(row?.updated_at);
        if (ts > maxTs) maxTs = ts;
        const local = await idbGetPhoto(row.id);
        if (!local || ts > posInt(local.updatedAt)) {
          await idbPutPhoto({
            id: row.id,
            targetType: row.target_type,
            targetId: row.target_id,
            mimeType: row.mime_type || "image/jpeg",
            sizeBytes: row.size_bytes || 0,
            width: row.width || null,
            height: row.height || null,
            ocrText: row.ocr_text || "",
            caption: row.caption || "",
            blob: row.deleted_at ? null : (local?.blob || null),
            thumbDataUrl: row.deleted_at ? "" : (local?.thumbDataUrl || ""),
            uploaded: true,
            updatedAt: ts,
            deletedAt: posInt(row.deleted_at) || null
          });
          pulled++;
        }
      }
      if (!body?.has_more || items.length === 0) break;
      offset += items.length;
    }

    // 2. Push pending uploads and deletes
    const allLocal = await idbGetAllPhotos();
    for (const rec of allLocal) {
      if (rec.uploaded) continue;
      if (rec.deletedAt) {
        const delRes = await deleteRemotePhoto(rec.id, cfg);
        if (delRes.ok) {
          await idbPutPhoto({ ...rec, uploaded: true });
          deleted++;
        }
      } else if (rec.blob) {
        const upRes = await uploadPhotoRecord(rec, cfg);
        if (upRes.unavailable) {
          return { unavailable: true, pulled, pushed, deleted };
        }
        if (upRes.uploaded) pushed++;
      }
    }

    meta.cursors[scopeKey] = maxTs > 0 ? Math.max(since, maxTs - 1) : since;
    saveMeta(meta);
    await refreshPendingPhotoCount();
    if (pulled > 0 || pushed > 0 || deleted > 0) emitPhotosChange();
    return { pulled, pushed, deleted, unavailable: false };
  }

  async function runSyncCycle() {
    if (!isConfigured()) {
      setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle", "");
      return { ok: false, skipped: true };
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setStatus("offline", "");
      return { ok: false, offline: true };
    }
    if (typeof appHooks.getState !== "function" || typeof appHooks.saveState !== "function") {
      return { ok: false, skipped: true };
    }

    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const scopeKey = getScopeKey(cfg);
    setStatus("syncing", "");

    try {
      const meta = loadMeta();
      const since = nonNegInt(meta.cursors[scopeKey] || 0);
      const scopePushed = isPlainObject(meta.pushed[scopeKey]) ? { ...meta.pushed[scopeKey] } : {};

      // 1. Pull remote delta (includes tombstones)
      const pull = await pullAllSince(cfg, userId, since);
      const { patchModules, referenceEntries, hasModuleChanges } = applyRemoteEntriesToPatch(pull.items);

      // Update read-only reference/log entry cache (e.g. titration, yield_calc, meal_log, scan_note)
      const refsCache = readJson(REFS_STORAGE_KEY, {}) || {};
      for (const ref of referenceEntries) {
        if (ref.deleted_at) {
          delete refsCache[ref.id];
        } else {
          refsCache[ref.id] = ref;
        }
      }
      if (referenceEntries.length > 0) {
        writeJson(REFS_STORAGE_KEY, refsCache);
      }

      // Track pulled versions under canonical scoped IDs so we never bounce back identical rows
      for (const row of pull.items) {
        const ts = posInt(row?.updated_at);
        if (!row?.id || ts <= 0) continue;
        const p = isPlainObject(row.payload) ? row.payload : {};
        const keyMap = {
          "pchem:pinned_calc": p.calc_id,
          "pchem:custom_constant": p.constant_id,
          "orgo:deck_progress": p.card_id,
          "orgo:sm2_schedule": p.card_id,
          "lab-scan:lab_reading": p.reading_id,
          "nutro:nutro_settings": "default",
          "nutro:nutro_targets": "default",
          "nutro:nutro_constraints": "default",
          "nutro:price_override": p.food_id,
          "nutro:saved_plan": p.plan_id
        };
        const rawKey = keyMap[`${row.module_id}:${row.entry_type}`];
        const trackIds = [row.id];
        if (rawKey) {
          trackIds.push(makeScopedEntryId(userId, row.module_id, row.entry_type, rawKey));
        }
        for (const tid of trackIds) {
          if (ts > posInt(scopePushed[tid])) scopePushed[tid] = ts;
        }
      }

      // 2. Deterministically merge pulled module patches into local Schema v2 state
      const localState = appHooks.getState();
      let workingState = localState;
      const mergeFn = appHooks.mergeStates || window.mergeStates;
      let mergedChanged = false;

      if (hasModuleChanges && typeof mergeFn === "function") {
        const prevJson = JSON.stringify(localState?.modules || {});
        const remoteWrapper = {
          ...localState,
          modules: patchModules
        };
        const merged = mergeFn(localState, remoteWrapper);
        const nextJson = JSON.stringify(merged?.modules || {});
        workingState = merged;
        if (nextJson !== prevJson) {
          appHooks.saveState(merged, { skipSyncQueue: true });
          mergedChanged = true;
        }
      }

      // 3. Also delta-sync shell entities (settings, habits, todos, routines, reminders, journal, experiments)
      const shellScopeKey = `${scopeKey}#shell`;
      const shellSince = nonNegInt(meta.cursors[shellScopeKey] || 0);
      const shellPull = await pullAllShellSince(cfg, userId, shellSince);
      if (!shellPull.unavailable && shellPull.items.length > 0) {
        const { patch: shellPatch, hasChanges: hasShellChanges } = applyRemoteShellEntriesToPatch(
          shellPull.items,
          workingState
        );
        for (const row of shellPull.items) {
          const ts = posInt(row?.updated_at);
          if (!row?.id || ts <= 0) continue;
          const p = isPlainObject(row.payload) ? row.payload : {};
          const rawKey = row.entity_type === "setting" ? "default" : (row.entity_type === "journal" ? p._dayKey : p.id);
          const trackIds = [row.id];
          if (rawKey) trackIds.push(makeScopedEntryId(userId, "shell", row.entity_type, String(rawKey)));
          for (const tid of trackIds) {
            if (ts > posInt(scopePushed[tid])) scopePushed[tid] = ts;
          }
        }
        if (hasShellChanges && typeof mergeFn === "function") {
          const prevFullJson = JSON.stringify(workingState || {});
          const mergedFull = mergeFn(workingState, { ...shellPatch, modules: workingState.modules });
          if (JSON.stringify(mergedFull || {}) !== prevFullJson) {
            workingState = mergedFull;
            appHooks.saveState(mergedFull, { skipSyncQueue: true });
            mergedChanged = true;
          }
        }
      }

      // 4. Extract dirty local module entries and push in batches of <= 50
      const candidateEntries = extractEntriesFromState(workingState, userId);
      const dirtyEntries = candidateEntries.filter((entry) => {
        const lastPushed = posInt(scopePushed[entry.id]);
        return entry.updated_at > lastPushed;
      });

      let pushResult = { applied: 0, skipped: 0, syncedMap: {} };
      if (dirtyEntries.length > 0) {
        pushResult = await pushEntriesInBatches(cfg, userId, dirtyEntries);
        Object.assign(scopePushed, pushResult.syncedMap);
      }

      // 5. Extract dirty local shell entries and push in batches of <= 50
      let shellPushResult = { applied: 0, skipped: 0, syncedMap: {} };
      if (!shellPull.unavailable) {
        const shellCandidates = extractShellEntriesFromState(workingState, userId);
        const dirtyShell = shellCandidates.filter((entry) => entry.updated_at > posInt(scopePushed[entry.id]));
        if (dirtyShell.length > 0) {
          shellPushResult = await pushShellInBatches(cfg, userId, dirtyShell);
          Object.assign(scopePushed, shellPushResult.syncedMap);
        }
        meta.cursors[shellScopeKey] = shellPull.maxUpdatedAt > 0
          ? Math.max(shellSince, shellPull.maxUpdatedAt - 1)
          : shellSince;
      }

      // 6. Sync R2 photo vault metadata & pending blobs (gracefully skips if Worker lacks R2 binding yet)
      let scanSync = { pulled: 0, pushed: 0, deleted: 0 };
      try {
        scanSync = await syncScanPhotos(cfg);
      } catch (_) {}

      // Advance cursor with 1ms overlap so concurrent same-ms writes are never missed (LWW is idempotent)
      const nextCursor = pull.maxUpdatedAt > 0 ? Math.max(since, pull.maxUpdatedAt - 1) : since;
      meta.cursors[scopeKey] = nextCursor;
      meta.pushed[scopeKey] = scopePushed;
      meta.lastSyncedAt = Date.now();
      meta.lastPulledCount = pull.items.length + shellPull.items.length + (scanSync.pulled || 0);
      meta.lastPushedCount = pushResult.applied + shellPushResult.applied + (scanSync.pushed || 0);
      meta.lastRefCount = Object.keys(refsCache).length;
      saveMeta(meta);

      setStatus("synced", "");
      if (mergedChanged && typeof appHooks.onStateMerged === "function") {
        appHooks.onStateMerged(workingState);
      }

      return {
        ok: true,
        pulled: pull.items.length + shellPull.items.length + (scanSync.pulled || 0),
        pushed: pushResult.applied + shellPushResult.applied + (scanSync.pushed || 0),
        skipped: pushResult.skipped + shellPushResult.skipped,
        mergedChanged,
        refs: Object.keys(refsCache).length
      };
    } catch (err) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      if (offline) {
        setStatus("offline", "");
      } else {
        setStatus("error", err?.message || "D1 sync failed");
      }
      return { ok: false, error: err?.message || "D1 sync failed" };
    }
  }

  function syncNow() {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (syncInFlight) {
      syncPendingAfterFlight = true;
      return syncInFlight;
    }
    syncInFlight = runSyncCycle().finally(() => {
      syncInFlight = null;
      if (syncPendingAfterFlight) {
        syncPendingAfterFlight = false;
        queueSync(500);
      }
    });
    return syncInFlight;
  }

  function queueSync(delayMs = DEBOUNCE_MS) {
    if (!isConfigured()) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setStatus("offline", "");
      return;
    }
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      syncNow();
    }, delayMs);
  }

  function configureApp(hooks) {
    appHooks = { ...appHooks, ...(hooks || {}) };
    if (isConfigured() && (typeof navigator === "undefined" || navigator.onLine)) {
      queueSync(600);
    } else if (typeof navigator !== "undefined" && !navigator.onLine) {
      setStatus("offline", "");
    } else {
      emitStatus();
    }
  }

  /* -------------------- Lifecycle Triggers -------------------- */
  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      if (isConfigured()) syncNow();
      else setStatus("idle", "");
    });
    window.addEventListener("offline", () => {
      setStatus("offline", "");
    });
  }

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && isConfigured() && navigator.onLine) {
        syncNow();
      }
    });
  }

  /* -------------------- Export Global API -------------------- */
  window.StoichD1 = {
    DEFAULT_D1_BASE_URL,
    DEFAULT_USER_ID,
    getConfig,
    setConfig,
    clearConfig,
    isConfigured,
    getStatus,
    onStatusChange,
    formatRelativeTime,
    testConnection,
    lookupCompounds,
    lookupFoods,
    getReferenceEntries,
    getDirtySummary,
    saveScanPhoto,
    listScanPhotos,
    listAllScanPhotosMap,
    getScanPhotoObjectUrl,
    deleteScanPhoto,
    onPhotosChange,
    syncScanPhotos,
    syncNow,
    queueSync,
    configureApp,
    __internal: {
      makeScopedEntryId,
      extractEntriesFromState,
      applyRemoteEntriesToPatch,
      extractShellEntriesFromState,
      applyRemoteShellEntriesToPatch
    }
  };
})();
