(() => {
  "use strict";

  const SAFE_ID_CHARS = /[^A-Za-z0-9._:-]/g;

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
    const keyPart =
      cleanedKey && cleanedKey !== String(rawKey || "").trim()
        ? `${cleanedKey}_${fnv1aHex(rawKey).slice(0, 6)}`
        : cleanedKey || fnv1aHex(`${moduleId}:${entryType}`);
    return `u_${tag}:${moduleId}:${entryType}:${keyPart}`.slice(0, 128);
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

  /**
   * Upgrade legacy numeric cursor (e.g. 1766710800000) or partial object
   * into a deterministic composite keyset cursor `{ ts, id }`.
   */
  function normalizeCursor(raw) {
    if (typeof raw === "number" && Number.isFinite(raw) && raw > 0) {
      return { ts: Math.floor(raw), id: "" };
    }
    if (isPlainObject(raw)) {
      const ts = nonNegInt(raw.ts);
      const id = typeof raw.id === "string" ? raw.id.trim().slice(0, 128) : "";
      return { ts, id };
    }
    return { ts: 0, id: "" };
  }

  function compareCursor(a, b) {
    const ca = normalizeCursor(a);
    const cb = normalizeCursor(b);
    if (ca.ts !== cb.ts) return ca.ts - cb.ts;
    return ca.id.localeCompare(cb.id);
  }

  /* -------------------- Declarative Module & Shell Contract -------------------- */
  const NUTRO_VALID = {
    profiles: new Set(["lk_male_avg", "lk_female_avg"]),
    diets: new Set(["non_veg", "egg_veg", "strict_veg"]),
    greens: new Set(["raw_sambola", "cooked_mallung"]),
    plates: new Set(["realistic", "strict_cheapest"]),
    retailers: new Set(["best_mix", "cargills", "keells", "arpico"])
  };

  function sanitizeNutroSettingsFields(src, includeHorizon) {
    const out = {
      profileId: NUTRO_VALID.profiles.has(src?.profileId) ? src.profileId : "lk_male_avg",
      dietMode: NUTRO_VALID.diets.has(src?.dietMode) ? src.dietMode : "non_veg",
      includeDairyInStrictVeg: Boolean(src?.includeDairyInStrictVeg),
      soakedPulses: Boolean(src?.soakedPulses),
      teaCoffeeWithMeals: Boolean(src?.teaCoffeeWithMeals),
      greensPrep: NUTRO_VALID.greens.has(src?.greensPrep) ? src.greensPrep : "raw_sambola",
      plateMode: NUTRO_VALID.plates.has(src?.plateMode) ? src.plateMode : "realistic",
      retailer: NUTRO_VALID.retailers.has(src?.retailer) ? src.retailer : "best_mix"
    };
    if (includeHorizon) out.horizonDays = src?.horizonDays === 7 ? 7 : 1;
    return out;
  }

  // Declarative descriptors for all synced modules (pchem, orgo, lab-scan, nutro)
  const MODULE_DESCRIPTORS = [
    {
      moduleId: "pchem",
      sliceKey: "pchem",
      collections: [
        {
          key: "pinnedCalcs",
          entryType: "pinned_calc",
          shape: "array",
          merge: "lww",
          idKey: "calc_id",
          toEntry(calc, userId) {
            if (!isPlainObject(calc) || !calc.id) return null;
            const updatedAt = posInt(calc.updatedAt);
            const calcId = clampStr(calc.id, 64);
            if (!updatedAt || !calcId) return null;
            return {
              id: makeScopedEntryId(userId, "pchem", "pinned_calc", calcId),
              module_id: "pchem",
              entry_type: "pinned_calc",
              title: clampStr(calc.title, 200, "Pinned Calculation"),
              updated_at: updatedAt,
              deleted_at: posInt(calc.deletedAt) || null,
              payload: {
                calc_id: calcId,
                calcType: clampStr(calc.calcType, 40, "stoichiometry"),
                title: clampStr(calc.title, 100, "Pinned Calculation"),
                inputs: isPlainObject(calc.inputs) ? calc.inputs : {},
                units: isPlainObject(calc.units) ? calc.units : {},
                resultSummary: String(calc.resultSummary ?? "").slice(0, 400),
                note: String(calc.note ?? "").slice(0, 1000),
                experimentId: calc.experimentId ? clampStr(calc.experimentId, 64) : null,
                createdAt: nonNegInt(calc.createdAt)
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.calc_id) return false;
            patchSlice.pinnedCalcs.push({
              id: p.calc_id,
              calcType: p.calcType,
              title: p.title || row.title,
              inputs: isPlainObject(p.inputs) ? p.inputs : {},
              units: isPlainObject(p.units) ? p.units : {},
              resultSummary: p.resultSummary || "",
              note: p.note || "",
              experimentId: p.experimentId ? clampStr(p.experimentId, 64) : null,
              createdAt: nonNegInt(p.createdAt),
              updatedAt: posInt(row.updated_at),
              deletedAt: posInt(row.deleted_at) || null
            });
            return true;
          }
        },
        {
          key: "customConstants",
          entryType: "custom_constant",
          shape: "map",
          merge: "lww",
          idKey: "constant_id",
          toEntry(item, userId, mapKey) {
            if (!isPlainObject(item)) return null;
            const updatedAt = posInt(item.updatedAt);
            const constId = clampStr(item.id || mapKey, 64);
            if (!updatedAt || !constId) return null;
            return {
              id: makeScopedEntryId(userId, "pchem", "custom_constant", constId),
              module_id: "pchem",
              entry_type: "custom_constant",
              title: clampStr(item.name || constId, 200, constId),
              updated_at: updatedAt,
              deleted_at: posInt(item.deletedAt) || null,
              payload: {
                constant_id: constId,
                name: clampStr(item.name || constId, 80, constId),
                kind: clampStr(item.kind, 32, "reagent"),
                formula: String(item.formula ?? "").slice(0, 80),
                value: finiteNum(item.value, 0),
                unit: String(item.unit ?? "").slice(0, 24)
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.constant_id) return false;
            patchSlice.customConstants[p.constant_id] = {
              id: p.constant_id,
              name: p.name || row.title,
              kind: p.kind || "reagent",
              formula: p.formula || "",
              value: finiteNum(p.value, 0),
              unit: p.unit || "",
              updatedAt: posInt(row.updated_at),
              deletedAt: posInt(row.deleted_at) || null
            };
            return true;
          }
        }
      ]
    },
    {
      moduleId: "orgo",
      sliceKey: "orgo",
      collections: [
        {
          key: "deckProgress",
          entryType: "deck_progress",
          shape: "map",
          merge: "monotonic_max",
          idKey: "card_id",
          toEntry(prog, userId, cardIdRaw) {
            if (!isPlainObject(prog)) return null;
            const updatedAt = posInt(prog.updatedAt);
            const cardId = clampStr(cardIdRaw, 80);
            if (!updatedAt || !cardId) return null;
            return {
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
                bestTimeMs: posInt(prog.bestTimeMs) || null
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.card_id) return false;
            patchSlice.deckProgress[p.card_id] = {
              attempts: nonNegInt(p.attempts),
              firstTryPasses: nonNegInt(p.firstTryPasses),
              completions: nonNegInt(p.completions),
              bestTimeMs: posInt(p.bestTimeMs) || null,
              updatedAt: posInt(row.updated_at)
            };
            return true;
          }
        },
        {
          key: "sm2Schedule",
          entryType: "sm2_schedule",
          shape: "map",
          merge: "lww",
          idKey: "card_id",
          toEntry(sched, userId, cardIdRaw) {
            if (!isPlainObject(sched)) return null;
            const updatedAt = posInt(sched.updatedAt);
            const cardId = clampStr(cardIdRaw, 80);
            if (!updatedAt || !cardId) return null;
            return {
              id: makeScopedEntryId(userId, "orgo", "sm2_schedule", cardId),
              module_id: "orgo",
              entry_type: "sm2_schedule",
              title: clampStr(`SM-2 · ${cardId}`, 200, cardId),
              updated_at: updatedAt,
              deleted_at: null,
              payload: {
                card_id: cardId,
                easeFactor: Math.min(10, Math.max(1.3, finiteNum(sched.easeFactor, 2.5))),
                intervalDays: nonNegInt(sched.intervalDays),
                repetitions: nonNegInt(sched.repetitions),
                dueDate: String(sched.dueDate ?? "").slice(0, 32),
                lastReviewedAt: nonNegInt(sched.lastReviewedAt)
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.card_id) return false;
            patchSlice.sm2Schedule[p.card_id] = {
              easeFactor: finiteNum(p.easeFactor, 2.5),
              intervalDays: nonNegInt(p.intervalDays),
              repetitions: nonNegInt(p.repetitions),
              dueDate: String(p.dueDate || ""),
              lastReviewedAt: nonNegInt(p.lastReviewedAt),
              updatedAt: posInt(row.updated_at)
            };
            return true;
          }
        }
      ]
    },
    {
      moduleId: "lab-scan",
      sliceKey: "lab",
      collections: [
        {
          key: "readings",
          entryType: "lab_reading",
          shape: "array",
          merge: "lww",
          idKey: "reading_id",
          toEntry(r, userId) {
            if (!isPlainObject(r) || !r.id) return null;
            const updatedAt = posInt(r.updatedAt);
            const readingId = clampStr(r.id, 64);
            if (!updatedAt || !readingId) return null;
            const val = finiteNum(r.value, 0);
            const unit = String(r.unit ?? "").slice(0, 16);
            const label = clampStr(r.sampleLabel || r.sessionTag || r.instrumentType, 120, "Lab reading");
            return {
              id: makeScopedEntryId(userId, "lab-scan", "lab_reading", readingId),
              module_id: "lab-scan",
              entry_type: "lab_reading",
              title: clampStr(`${val}${unit ? " " + unit : ""} · ${label}`, 200, "Lab reading"),
              updated_at: updatedAt,
              deleted_at: posInt(r.deletedAt) || null,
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
                experimentId: r.experimentId ? clampStr(r.experimentId, 64) : null,
                timestamp: nonNegInt(r.timestamp)
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.reading_id) return false;
            patchSlice.readings.push({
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
              experimentId: p.experimentId ? clampStr(p.experimentId, 64) : null,
              timestamp: nonNegInt(p.timestamp),
              updatedAt: posInt(row.updated_at),
              deletedAt: posInt(row.deleted_at) || null
            });
            return true;
          }
        }
      ]
    },
    {
      moduleId: "nutro",
      sliceKey: "nutro",
      collections: [
        {
          key: "settings",
          entryType: "nutro_settings",
          shape: "singleton",
          merge: "lww",
          idKey: null,
          toEntry(src, userId) {
            if (!isPlainObject(src) || posInt(src.updatedAt) <= 0) return null;
            return {
              id: makeScopedEntryId(userId, "nutro", "nutro_settings", "default"),
              module_id: "nutro",
              entry_type: "nutro_settings",
              title: "NUTRO LK Settings",
              updated_at: posInt(src.updatedAt),
              deleted_at: null,
              payload: sanitizeNutroSettingsFields(src, true)
            };
          },
          fromRow(row, patchSlice) {
            patchSlice.settings = { ...row.payload, updatedAt: posInt(row.updated_at) };
            return true;
          }
        },
        {
          key: "customTargets",
          entryType: "nutro_targets",
          shape: "singleton",
          merge: "lww",
          idKey: null,
          toEntry(src, userId) {
            if (!isPlainObject(src) || posInt(src.updatedAt) <= 0) return null;
            return {
              id: makeScopedEntryId(userId, "nutro", "nutro_targets", "default"),
              module_id: "nutro",
              entry_type: "nutro_targets",
              title: "NUTRO LK Custom Targets",
              updated_at: posInt(src.updatedAt),
              deleted_at: null,
              payload: {
                kcalMin: optFiniteNum(src.kcalMin) !== null ? Math.max(0, finiteNum(src.kcalMin)) : null,
                kcalMax: optFiniteNum(src.kcalMax) !== null ? Math.max(0, finiteNum(src.kcalMax)) : null,
                digestibleProteinG:
                  optFiniteNum(src.digestibleProteinG) !== null ? Math.max(0, finiteNum(src.digestibleProteinG)) : null,
                maxSodiumMg: optFiniteNum(src.maxSodiumMg) !== null ? Math.max(0, finiteNum(src.maxSodiumMg)) : null
              }
            };
          },
          fromRow(row, patchSlice) {
            patchSlice.customTargets = { ...row.payload, updatedAt: posInt(row.updated_at) };
            return true;
          }
        },
        {
          key: "customConstraints",
          entryType: "nutro_constraints",
          shape: "singleton",
          merge: "lww",
          idKey: null,
          toEntry(src, userId) {
            if (!isPlainObject(src) || posInt(src.updatedAt) <= 0) return null;
            const foodMaxGrams = {};
            if (isPlainObject(src.foodMaxGrams)) {
              for (const [k, v] of Object.entries(src.foodMaxGrams)) {
                const cleanKey = clampStr(k, 64);
                if (!cleanKey) continue;
                const g = finiteNum(v, -1);
                if (g >= 0 && g <= 5000) foodMaxGrams[cleanKey] = g;
              }
            }
            return {
              id: makeScopedEntryId(userId, "nutro", "nutro_constraints", "default"),
              module_id: "nutro",
              entry_type: "nutro_constraints",
              title: "NUTRO LK Constraints",
              updated_at: posInt(src.updatedAt),
              deleted_at: null,
              payload: {
                excludedFoodIds: Array.isArray(src.excludedFoodIds)
                  ? src.excludedFoodIds.map((id) => clampStr(id, 64)).filter(Boolean).slice(0, 200)
                  : [],
                foodMaxGrams
              }
            };
          },
          fromRow(row, patchSlice) {
            patchSlice.customConstraints = { ...row.payload, updatedAt: posInt(row.updated_at) };
            return true;
          }
        },
        {
          key: "priceOverrides",
          entryType: "price_override",
          shape: "map",
          merge: "lww",
          idKey: "food_id",
          toEntry(ov, userId, foodKey) {
            if (!isPlainObject(ov)) return null;
            const updatedAt = posInt(ov.updatedAt);
            const foodId = clampStr(ov.food_id || foodKey, 64);
            if (!updatedAt || !foodId) return null;
            return {
              id: makeScopedEntryId(userId, "nutro", "price_override", foodId),
              module_id: "nutro",
              entry_type: "price_override",
              title: clampStr(`Price · ${foodId}`, 200, foodId),
              updated_at: updatedAt,
              deleted_at: posInt(ov.deletedAt) || null,
              payload: {
                food_id: foodId,
                purchase_unit_price_lkr: Math.max(0, Math.min(100000, finiteNum(ov.purchase_unit_price_lkr, 0))),
                lkr_per_100g_edible: Math.max(0, Math.min(100000, finiteNum(ov.lkr_per_100g_edible, 0))),
                updated_at: clampStr(ov.updated_at, 64, new Date(updatedAt).toISOString())
              }
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.food_id) return false;
            const updatedAt = posInt(row.updated_at);
            patchSlice.priceOverrides[p.food_id] = {
              food_id: p.food_id,
              purchase_unit_price_lkr: finiteNum(p.purchase_unit_price_lkr, 0),
              lkr_per_100g_edible: finiteNum(p.lkr_per_100g_edible, 0),
              updated_at: p.updated_at || new Date(updatedAt).toISOString(),
              updatedAt,
              deletedAt: posInt(row.deleted_at) || null
            };
            return true;
          }
        },
        {
          key: "savedPlans",
          entryType: "saved_plan",
          shape: "array",
          merge: "lww",
          idKey: "plan_id",
          toEntry(plan, userId) {
            if (!isPlainObject(plan) || !plan.id) return null;
            const updatedAt = posInt(plan.updatedAt);
            const planId = clampStr(plan.id, 64);
            if (!updatedAt || !planId) return null;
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
            return {
              id: makeScopedEntryId(userId, "nutro", "saved_plan", planId),
              module_id: "nutro",
              entry_type: "saved_plan",
              title: clampStr(plan.name, 200, "Saved meal plan"),
              updated_at: updatedAt,
              deleted_at: posInt(plan.deletedAt) || null,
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
            };
          },
          fromRow(row, patchSlice) {
            const p = row.payload;
            if (!p?.plan_id) return false;
            patchSlice.savedPlans.push({
              id: p.plan_id,
              name: p.name || row.title,
              createdAt: nonNegInt(p.createdAt),
              updatedAt: posInt(row.updated_at),
              deletedAt: posInt(row.deleted_at) || null,
              settingsSnapshot: p.settingsSnapshot || {},
              horizonDays: p.horizonDays === 7 ? 7 : 1,
              totalCostLkr: finiteNum(p.totalCostLkr, 0),
              items: Array.isArray(p.items) ? p.items : [],
              summaryTotals: p.summaryTotals || {}
            });
            return true;
          }
        }
      ]
    }
  ];

  const COLLECTION_LOOKUP = new Map();
  for (const mod of MODULE_DESCRIPTORS) {
    for (const col of mod.collections) {
      COLLECTION_LOOKUP.set(`${mod.moduleId}:${col.entryType}`, { mod, col });
    }
  }

  function extractModuleEntries(state, userId) {
    const entries = [];
    const mods = isPlainObject(state?.modules) ? state.modules : {};
    for (const mod of MODULE_DESCRIPTORS) {
      const slice = isPlainObject(mods[mod.sliceKey]) ? mods[mod.sliceKey] : {};
      for (const col of mod.collections) {
        const container = slice[col.key];
        if (col.shape === "array" && Array.isArray(container)) {
          for (const item of container) {
            const entry = col.toEntry(item, userId);
            if (entry) entries.push(entry);
          }
        } else if (col.shape === "map" && isPlainObject(container)) {
          for (const [k, item] of Object.entries(container)) {
            const entry = col.toEntry(item, userId, k);
            if (entry) entries.push(entry);
          }
        } else if (col.shape === "singleton" && isPlainObject(container)) {
          const entry = col.toEntry(container, userId);
          if (entry) entries.push(entry);
        }
      }
    }
    return entries;
  }

  function applyRemoteModuleEntries(remoteEntries) {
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
      if (!posInt(row.updated_at)) continue;
      const spec = COLLECTION_LOOKUP.get(`${row.module_id}:${row.entry_type}`);
      if (spec) {
        const applied = spec.col.fromRow(row, patchModules[spec.mod.sliceKey]);
        if (applied) hasModuleChanges = true;
      } else {
        referenceEntries.push(row);
      }
    }

    return { patchModules, referenceEntries, hasModuleChanges };
  }

  function resolveModuleTrackIds(row, userId) {
    const ids = [];
    if (row?.id) ids.push(row.id);
    const spec = COLLECTION_LOOKUP.get(`${row?.module_id}:${row?.entry_type}`);
    if (spec) {
      const p = isPlainObject(row.payload) ? row.payload : {};
      const rawKey = spec.col.idKey ? p[spec.col.idKey] : "default";
      if (rawKey) {
        ids.push(makeScopedEntryId(userId, row.module_id, row.entry_type, String(rawKey)));
      }
    }
    return ids;
  }

  const SHELL_ARRAY_SPECS = [
    { stateKey: "habits", entityType: "habit", labelFn: (h) => h.name || "Habit" },
    { stateKey: "todos", entityType: "todo", labelFn: (t) => t.text || "Task" },
    { stateKey: "routines", entityType: "routine", labelFn: (r) => r.name || "Routine" },
    { stateKey: "reminders", entityType: "reminder", labelFn: (r) => r.task || "Reminder" },
    { stateKey: "experiments", entityType: "experiment", labelFn: (e) => e.title || "Experiment" }
  ];

  function extractShellEntries(state, userId) {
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

    for (const spec of SHELL_ARRAY_SPECS) {
      const arr = state[spec.stateKey];
      if (!Array.isArray(arr)) continue;
      for (const item of arr) {
        if (!isPlainObject(item) || !item.id) continue;
        const ts = posInt(item.updatedAt);
        if (!ts) continue;
        entries.push({
          id: makeScopedEntryId(userId, "shell", spec.entityType, String(item.id)),
          entity_type: spec.entityType,
          title: clampStr(spec.labelFn(item), 200, spec.entityType),
          updated_at: ts,
          deleted_at: posInt(item.deletedAt) || null,
          payload: { ...item }
        });
      }
    }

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

  function applyRemoteShellEntries(remoteRows, baseState) {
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

  function resolveShellTrackIds(row, userId) {
    const ids = [];
    if (row?.id) ids.push(row.id);
    const p = isPlainObject(row?.payload) ? row.payload : {};
    const rawKey = row?.entity_type === "setting" ? "default" : row?.entity_type === "journal" ? p._dayKey : p.id;
    if (rawKey && row?.entity_type) {
      ids.push(makeScopedEntryId(userId, "shell", row.entity_type, String(rawKey)));
    }
    return ids;
  }

  const api = {
    MODULE_DESCRIPTORS,
    makeScopedEntryId,
    normalizeCursor,
    compareCursor,
    extractModuleEntries,
    applyRemoteModuleEntries,
    resolveModuleTrackIds,
    extractShellEntries,
    applyRemoteShellEntries,
    resolveShellTrackIds
  };

  if (typeof window !== "undefined") {
    window.StoichContract = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
