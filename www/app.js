(() => {
  "use strict";

  const STORAGE_KEY = "stoich_v1";
  const SCHEMA_VERSION = 2;
  const COLORS = ["#34c38f", "#64b5f6", "#d99b38", "#e05a5f", "#a3a9b8"];
  const EMOJIS = ["", "", "", "", "", "", "", "", "", "", "", ""];
  const MOODS = [
    { id: "energized", emoji: "", label: "Sharp" },
    { id: "calm", emoji: "", label: "Steady" },
    { id: "focused", emoji: "", label: "Focused" },
    { id: "tired", emoji: "", label: "Fatigued" },
    { id: "stressed", emoji: "", label: "Overloaded" }
  ];

  /* -------------------- Date Helpers (Local Time) -------------------- */
  function dateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function parseDateKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d, 12, 0, 0);
  }

  function shiftDateKey(key, deltaDays) {
    const dt = parseDateKey(key);
    dt.setDate(dt.getDate() + deltaDays);
    return dateKey(dt);
  }

  function lastNDays(n, endKey = dateKey()) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      out.push(shiftDateKey(endKey, -i));
    }
    return out;
  }

  function shortDay(key) {
    return parseDateKey(key).toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
  }

  function formatPrettyDate(key) {
    const dt = parseDateKey(key);
    const today = dateKey();
    const yesterday = shiftDateKey(today, -1);
    const base = dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    if (key === today) return `Today · ${base}`;
    if (key === yesterday) return `Yesterday · ${base}`;
    return base;
  }

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* -------------------- Smart Task Parser & Reminder Helpers -------------------- */
  function computeTodoNotificationId(taskId) {
    if (window.ColdStartTaskParser && typeof window.ColdStartTaskParser.computeNotificationId === "function") {
      return window.ColdStartTaskParser.computeNotificationId(taskId);
    }
    const str = String(taskId || "");
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return 200000 + ((hash >>> 0) % 1999800000);
  }

  function parseSmartTaskSafe(rawText, now = new Date()) {
    if (window.ColdStartTaskParser && typeof window.ColdStartTaskParser.parseSmartTask === "function") {
      return window.ColdStartTaskParser.parseSmartTask(rawText, now);
    }
    const trimmed = String(rawText || "").trim();
    return {
      rawInput: String(rawText || ""),
      cleanTitle: trimmed,
      dueDate: null,
      hasExplicitTime: false,
      tags: [],
      priority: false,
      tokens: []
    };
  }

  function formatTodoSchedule(dateObj, hasExplicitTime, now = new Date()) {
    if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) return "";
    if (window.ColdStartTaskParser && typeof window.ColdStartTaskParser.formatScheduledDateTime === "function") {
      return window.ColdStartTaskParser.formatScheduledDateTime(dateObj, Boolean(hasExplicitTime), now);
    }
    const base = formatPrettyDate(dateKey(dateObj));
    if (!hasExplicitTime) return base;
    return `${base} · ${dateObj.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
  }

  function renderHighlightedInputHtml(rawText, tokens) {
    const text = String(rawText || "");
    if (!text) return "";
    if (!Array.isArray(tokens) || tokens.length === 0) {
      return esc(text);
    }
    let out = "";
    let cursor = 0;
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok || tok.start < cursor || tok.end <= tok.start || tok.end > text.length) continue;
      if (tok.start > cursor) {
        out += esc(text.slice(cursor, tok.start));
      }
      const cls = tok.type === "priority"
        ? "smart-tok smart-tok--priority"
        : tok.type === "tag"
          ? "smart-tok smart-tok--tag"
          : "smart-tok";
      out += `<mark class="${cls}">${esc(text.slice(tok.start, tok.end))}</mark>`;
      cursor = tok.end;
    }
    if (cursor < text.length) {
      out += esc(text.slice(cursor));
    }
    return out;
  }

  /* -------------------- Sound Chime (Offline Web Audio + iOS Unlock) -------------------- */
  function getSharedAudioCtx() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!window.__coldstartAudioCtx || window.__coldstartAudioCtx.state === "closed") {
        window.__coldstartAudioCtx = new AudioCtx();
      }
      if (window.__coldstartAudioCtx.state === "suspended") {
        window.__coldstartAudioCtx.resume().catch(() => {});
      }
      return window.__coldstartAudioCtx;
    } catch (_) {
      return null;
    }
  }

  window.__coldstartGetAudioCtx = getSharedAudioCtx;

  function unlockAudioOnFirstGesture() {
    const unlock = () => {
      const ctx = getSharedAudioCtx();
      if (ctx) {
        try {
          const buf = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.start(0);
        } catch (_) {}
      }
      window.removeEventListener("touchstart", unlock, true);
      window.removeEventListener("pointerdown", unlock, true);
    };
    window.addEventListener("touchstart", unlock, { capture: true, passive: true });
    window.addEventListener("pointerdown", unlock, { capture: true, passive: true });
  }
  unlockAudioOnFirstGesture();

  function isIosDevice() {
    const ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function isStandalonePwa() {
    return Boolean(window.navigator.standalone || window.matchMedia?.("(display-mode: standalone)")?.matches);
  }

  function playChime(type = "step") {
    if (!state.settings.soundEnabled) return;
    try {
      const ctx = getSharedAudioCtx();
      if (!ctx) return;
      const notes = type === "finish" ? [523.25, 659.25, 783.99] : [587.33, 880];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.13;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.38);
      });
    } catch (_) {}
  }

  /* -------------------- Default State, Schema v2 Migration & Merge Engine -------------------- */
  function toEpochMs(value, fallback) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  function sanitizeHexColor(val, fallback = "#f5b942") {
    const s = String(val ?? "").trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : fallback;
  }

  function clampStr(val, maxLen, fallback = "") {
    const s = String(val ?? "");
    const trimmed = maxLen > 0 ? s.slice(0, maxLen) : s;
    return trimmed || fallback;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeCheckins(checkins) {
    const out = {};
    if (!checkins || typeof checkins !== "object") return out;
    for (const [k, v] of Object.entries(checkins)) {
      const num = Number(v);
      if (Number.isFinite(num) && num > 0) out[k] = num;
    }
    return out;
  }

  function normalizeCompletions(completions) {
    const out = {};
    if (!completions || typeof completions !== "object") return out;
    for (const [k, v] of Object.entries(completions)) {
      if (v) out[k] = true;
    }
    return out;
  }

  function normalizePomodoroSettings(raw) {
    if (window.ColdStartPomodoro && typeof window.ColdStartPomodoro.normalizeSettings === "function") {
      return window.ColdStartPomodoro.normalizeSettings(raw);
    }
    const src = raw && typeof raw === "object" ? raw : {};
    const clamp = (v, fb) => {
      const n = Math.round(Number(v));
      return Number.isFinite(n) ? Math.max(1, Math.min(120, n)) : fb;
    };
    return {
      focusMin: clamp(src.focusMin, 25),
      shortBreakMin: clamp(src.shortBreakMin, 5),
      longBreakMin: clamp(src.longBreakMin, 15),
      longBreakEvery: 4,
      autoStartBreaks: Boolean(src.autoStartBreaks),
      autoStartFocus: Boolean(src.autoStartFocus)
    };
  }

  function createDefaultNutroState() {
    return {
      settings: {
        profileId: "lk_male_avg",
        dietMode: "non_veg",
        includeDairyInStrictVeg: false,
        soakedPulses: false,
        teaCoffeeWithMeals: false,
        greensPrep: "raw_sambola",
        plateMode: "realistic",
        retailer: "best_mix",
        horizonDays: 1,
        updatedAt: 0
      },
      customTargets: {
        kcalMin: null,
        kcalMax: null,
        digestibleProteinG: null,
        maxSodiumMg: null,
        updatedAt: 0
      },
      customConstraints: {
        excludedFoodIds: [],
        foodMaxGrams: {},
        updatedAt: 0
      },
      priceOverrides: {},
      savedPlans: []
    };
  }

  function normalizeNutroState(raw) {
    const def = createDefaultNutroState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return def;

    const validProfiles = new Set(["lk_male_avg", "lk_female_avg"]);
    const validDiets = new Set(["non_veg", "egg_veg", "strict_veg"]);
    const validGreens = new Set(["raw_sambola", "cooked_mallung"]);
    const validPlates = new Set(["realistic", "strict_cheapest"]);
    const validRetailers = new Set(["best_mix", "cargills", "keells", "arpico"]);
    const safeIdRe = /^[a-z0-9_]{1,64}$/;

    const rs = raw.settings && typeof raw.settings === "object" ? raw.settings : {};
    const settings = {
      profileId: validProfiles.has(rs.profileId) ? rs.profileId : def.settings.profileId,
      dietMode: validDiets.has(rs.dietMode) ? rs.dietMode : def.settings.dietMode,
      includeDairyInStrictVeg: Boolean(rs.includeDairyInStrictVeg),
      soakedPulses: Boolean(rs.soakedPulses),
      teaCoffeeWithMeals: Boolean(rs.teaCoffeeWithMeals),
      greensPrep: validGreens.has(rs.greensPrep) ? rs.greensPrep : def.settings.greensPrep,
      plateMode: validPlates.has(rs.plateMode) ? rs.plateMode : def.settings.plateMode,
      retailer: validRetailers.has(rs.retailer) ? rs.retailer : def.settings.retailer,
      horizonDays: rs.horizonDays === 7 ? 7 : 1,
      updatedAt: toEpochMs(rs.updatedAt, 0)
    };

    const clampOptNum = (v, min, max) => {
      if (v === null || v === undefined || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : null;
    };
    const rt = raw.customTargets && typeof raw.customTargets === "object" ? raw.customTargets : {};
    const kcalMin = clampOptNum(rt.kcalMin, 1000, 4500);
    const rawKcalMax = clampOptNum(rt.kcalMax, 1200, 5500);
    const customTargets = {
      kcalMin,
      kcalMax: kcalMin !== null && rawKcalMax !== null && rawKcalMax < kcalMin ? kcalMin : rawKcalMax,
      digestibleProteinG: clampOptNum(rt.digestibleProteinG, 20, 250),
      maxSodiumMg: clampOptNum(rt.maxSodiumMg, 500, 5000),
      updatedAt: toEpochMs(rt.updatedAt, 0)
    };

    const rc = raw.customConstraints && typeof raw.customConstraints === "object" ? raw.customConstraints : {};
    const excludedFoodIds = Array.isArray(rc.excludedFoodIds)
      ? Array.from(new Set(rc.excludedFoodIds.map(id => String(id || "").trim()).filter(id => safeIdRe.test(id))))
      : [];
    const foodMaxGrams = {};
    if (rc.foodMaxGrams && typeof rc.foodMaxGrams === "object" && !Array.isArray(rc.foodMaxGrams)) {
      for (const [k, v] of Object.entries(rc.foodMaxGrams)) {
        if (!safeIdRe.test(k)) continue;
        const g = Number(v);
        if (Number.isFinite(g) && g >= 0 && g <= 5000) foodMaxGrams[k] = Math.round(g);
      }
    }
    const customConstraints = {
      excludedFoodIds,
      foodMaxGrams,
      updatedAt: toEpochMs(rc.updatedAt, 0)
    };

    const priceOverrides = {};
    if (raw.priceOverrides && typeof raw.priceOverrides === "object" && !Array.isArray(raw.priceOverrides)) {
      for (const [key, val] of Object.entries(raw.priceOverrides)) {
        if (!safeIdRe.test(key) || !val || typeof val !== "object" || Array.isArray(val)) continue;
        const deletedAt = typeof val.deletedAt === "number" && Number.isFinite(val.deletedAt) ? val.deletedAt : null;
        const unitPrice = Number(val.purchase_unit_price_lkr);
        const per100g = Number(val.lkr_per_100g_edible);
        const parsedIso = typeof val.updated_at === "string" ? Date.parse(val.updated_at) : NaN;
        const updatedAt = toEpochMs(val.updatedAt, deletedAt ?? (Number.isFinite(parsedIso) ? parsedIso : 0));
        if (Number.isFinite(unitPrice) && unitPrice >= 1 && unitPrice <= 100000 && Number.isFinite(per100g) && per100g >= 0.01 && per100g <= 100000) {
          priceOverrides[key] = {
            food_id: key,
            purchase_unit_price_lkr: Number(unitPrice.toFixed(2)),
            lkr_per_100g_edible: Number(per100g.toFixed(2)),
            updated_at: typeof val.updated_at === "string" && !Number.isNaN(parsedIso)
              ? val.updated_at
              : new Date(updatedAt || Date.now()).toISOString(),
            updatedAt,
            deletedAt
          };
        } else if (deletedAt !== null) {
          priceOverrides[key] = {
            food_id: key,
            purchase_unit_price_lkr: 1,
            lkr_per_100g_edible: 1,
            updated_at: new Date(deletedAt).toISOString(),
            updatedAt,
            deletedAt
          };
        }
      }
    }

    const savedPlans = Array.isArray(raw.savedPlans)
      ? raw.savedPlans
          .filter(p => p && typeof p === "object" && p.id)
          .slice(0, 60)
          .map(p => {
            const createdAt = toEpochMs(p.createdAt, 0);
            const deletedAt = typeof p.deletedAt === "number" && Number.isFinite(p.deletedAt) ? p.deletedAt : null;
            const updatedAt = toEpochMs(p.updatedAt, deletedAt ?? createdAt);
            const snapRaw = p.settingsSnapshot && typeof p.settingsSnapshot === "object" ? p.settingsSnapshot : {};
            const items = Array.isArray(p.items)
              ? p.items
                  .filter(it => it && typeof it === "object" && safeIdRe.test(String(it.foodId || "")))
                  .map(it => ({
                    foodId: String(it.foodId),
                    grams: Math.max(0, Number(it.grams) || 0),
                    costLkr: Math.max(0, Number(it.costLkr) || 0)
                  }))
                  .filter(it => it.grams > 0)
              : [];
            const st = p.summaryTotals && typeof p.summaryTotals === "object" ? p.summaryTotals : {};
            return {
              id: clampStr(p.id, 64),
              name: clampStr(p.name || "Saved meal plan", 80, "Saved meal plan"),
              createdAt,
              updatedAt,
              deletedAt,
              settingsSnapshot: {
                profileId: validProfiles.has(snapRaw.profileId) ? snapRaw.profileId : def.settings.profileId,
                dietMode: validDiets.has(snapRaw.dietMode) ? snapRaw.dietMode : def.settings.dietMode,
                includeDairyInStrictVeg: Boolean(snapRaw.includeDairyInStrictVeg),
                soakedPulses: Boolean(snapRaw.soakedPulses),
                teaCoffeeWithMeals: Boolean(snapRaw.teaCoffeeWithMeals),
                greensPrep: validGreens.has(snapRaw.greensPrep) ? snapRaw.greensPrep : def.settings.greensPrep,
                plateMode: validPlates.has(snapRaw.plateMode) ? snapRaw.plateMode : def.settings.plateMode,
                retailer: validRetailers.has(snapRaw.retailer) ? snapRaw.retailer : def.settings.retailer
              },
              horizonDays: p.horizonDays === 7 ? 7 : 1,
              totalCostLkr: Math.max(0, Number(p.totalCostLkr) || 0),
              items,
              summaryTotals: {
                kcal: Math.max(0, Number(st.kcal) || 0),
                digestibleProteinG: Math.max(0, Number(st.digestibleProteinG) || 0),
                absorbedIronMg: Math.max(0, Number(st.absorbedIronMg) || 0),
                absorbedCalciumMg: Math.max(0, Number(st.absorbedCalciumMg) || 0)
              }
            };
          })
      : [];

    return {
      settings,
      customTargets,
      customConstraints,
      priceOverrides,
      savedPlans
    };
  }

  function mergeNutroStates(localRaw, remoteRaw) {
    const local = normalizeNutroState(localRaw);
    const remote = normalizeNutroState(remoteRaw);

    const priceOverrides = {};
    const overrideKeys = new Set([
      ...Object.keys(local.priceOverrides || {}),
      ...Object.keys(remote.priceOverrides || {})
    ]);
    for (const key of Array.from(overrideKeys).sort()) {
      const l = local.priceOverrides[key];
      const r = remote.priceOverrides[key];
      priceOverrides[key] = l && r ? cloneData(pickNewer(l, r)) : cloneData(l || r);
    }

    const savedPlans = mergeById(local.savedPlans, remote.savedPlans, (l, r) =>
      cloneData(pickNewer(l, r))
    );

    return {
      settings: cloneData(pickNewer(local.settings, remote.settings)),
      customTargets: cloneData(pickNewer(local.customTargets, remote.customTargets)),
      customConstraints: cloneData(pickNewer(local.customConstraints, remote.customConstraints)),
      priceOverrides,
      savedPlans
    };
  }

  function createDefaultPchemState() {
    return {
      pinnedCalcs: [],
      customConstants: {}
    };
  }

  function normalizePchemState(raw) {
    const base = raw && typeof raw === "object" ? raw : {};
    const pinnedCalcs = Array.isArray(base.pinnedCalcs)
      ? base.pinnedCalcs
          .filter(c => c && typeof c === "object" && c.id)
          .slice(0, 120)
          .map(c => ({
            id: clampStr(c.id, 64),
            calcType: clampStr(c.calcType || "stoichiometry", 40, "stoichiometry"),
            title: clampStr(c.title || "Pinned Calculation", 100, "Pinned Calculation"),
            inputs: c.inputs && typeof c.inputs === "object" ? cloneData(c.inputs) : {},
            units: c.units && typeof c.units === "object" ? cloneData(c.units) : {},
            resultSummary: clampStr(c.resultSummary || "", 400),
            note: clampStr(c.note || "", 1000),
            experimentId: c.experimentId ? clampStr(c.experimentId, 64) : null,
            createdAt: toEpochMs(c.createdAt, Date.now()),
            updatedAt: toEpochMs(c.updatedAt, Date.now()),
            deletedAt: typeof c.deletedAt === "number" && Number.isFinite(c.deletedAt) ? c.deletedAt : null
          }))
      : [];

    const customConstants = {};
    if (base.customConstants && typeof base.customConstants === "object" && !Array.isArray(base.customConstants)) {
      for (const [key, val] of Object.entries(base.customConstants)) {
        if (!val || typeof val !== "object") continue;
        const cleanKey = clampStr(key, 64);
        if (!cleanKey) continue;
        customConstants[cleanKey] = {
          id: cleanKey,
          name: clampStr(val.name || cleanKey, 80),
          kind: clampStr(val.kind || "reagent", 32, "reagent"),
          formula: clampStr(val.formula || "", 80),
          value: Number.isFinite(Number(val.value)) ? Number(val.value) : 0,
          unit: clampStr(val.unit || "", 24),
          updatedAt: toEpochMs(val.updatedAt, Date.now()),
          deletedAt: typeof val.deletedAt === "number" && Number.isFinite(val.deletedAt) ? val.deletedAt : null
        };
      }
    }

    return { pinnedCalcs, customConstants };
  }

  function mergePchemStates(localRaw, remoteRaw) {
    const local = normalizePchemState(localRaw);
    const remote = normalizePchemState(remoteRaw);
    const pinnedCalcs = mergeById(local.pinnedCalcs, remote.pinnedCalcs, (l, r) =>
      cloneData(pickNewer(l, r))
    );
    const customConstants = {};
    const keys = new Set([
      ...Object.keys(local.customConstants || {}),
      ...Object.keys(remote.customConstants || {})
    ]);
    for (const key of Array.from(keys).sort()) {
      const l = local.customConstants[key];
      const r = remote.customConstants[key];
      customConstants[key] = l && r ? cloneData(pickNewer(l, r)) : cloneData(l || r);
    }
    return { pinnedCalcs, customConstants };
  }

  function createDefaultOrgoState() {
    return {
      deckProgress: {},
      sm2Schedule: {}
    };
  }

  function normalizeOrgoState(raw) {
    const base = raw && typeof raw === "object" ? raw : {};
    const deckProgress = {};
    if (base.deckProgress && typeof base.deckProgress === "object" && !Array.isArray(base.deckProgress)) {
      for (const [cardId, prog] of Object.entries(base.deckProgress)) {
        if (!prog || typeof prog !== "object") continue;
        const cleanId = clampStr(cardId, 80);
        if (!cleanId) continue;
        deckProgress[cleanId] = {
          attempts: Math.max(0, Math.round(Number(prog.attempts) || 0)),
          firstTryPasses: Math.max(0, Math.round(Number(prog.firstTryPasses) || 0)),
          completions: Math.max(0, Math.round(Number(prog.completions) || 0)),
          bestTimeMs: typeof prog.bestTimeMs === "number" && prog.bestTimeMs > 0 ? Math.round(prog.bestTimeMs) : null,
          updatedAt: toEpochMs(prog.updatedAt, 0)
        };
      }
    }

    const sm2Schedule = {};
    if (base.sm2Schedule && typeof base.sm2Schedule === "object" && !Array.isArray(base.sm2Schedule)) {
      for (const [cardId, sched] of Object.entries(base.sm2Schedule)) {
        if (!sched || typeof sched !== "object") continue;
        const cleanId = clampStr(cardId, 80);
        if (!cleanId) continue;
        sm2Schedule[cleanId] = {
          easeFactor: Number.isFinite(Number(sched.easeFactor)) ? Math.max(1.3, Number(sched.easeFactor)) : 2.5,
          intervalDays: Math.max(0, Math.round(Number(sched.intervalDays) || 0)),
          repetitions: Math.max(0, Math.round(Number(sched.repetitions) || 0)),
          dueDate: clampStr(sched.dueDate || "", 32),
          lastReviewedAt: toEpochMs(sched.lastReviewedAt, 0),
          updatedAt: toEpochMs(sched.updatedAt, 0)
        };
      }
    }

    return { deckProgress, sm2Schedule };
  }

  function mergeOrgoStates(localRaw, remoteRaw) {
    const local = normalizeOrgoState(localRaw);
    const remote = normalizeOrgoState(remoteRaw);

    const deckProgress = {};
    const progKeys = new Set([
      ...Object.keys(local.deckProgress || {}),
      ...Object.keys(remote.deckProgress || {})
    ]);
    for (const key of Array.from(progKeys).sort()) {
      const l = local.deckProgress[key];
      const r = remote.deckProgress[key];
      if (l && r) {
        const bestTimes = [l.bestTimeMs, r.bestTimeMs].filter(v => typeof v === "number" && v > 0);
        deckProgress[key] = {
          attempts: Math.max(l.attempts || 0, r.attempts || 0),
          firstTryPasses: Math.max(l.firstTryPasses || 0, r.firstTryPasses || 0),
          completions: Math.max(l.completions || 0, r.completions || 0),
          bestTimeMs: bestTimes.length > 0 ? Math.min(...bestTimes) : null,
          updatedAt: Math.max(toEpochMs(l.updatedAt, 0), toEpochMs(r.updatedAt, 0))
        };
      } else {
        deckProgress[key] = cloneData(l || r);
      }
    }

    const sm2Schedule = {};
    const schedKeys = new Set([
      ...Object.keys(local.sm2Schedule || {}),
      ...Object.keys(remote.sm2Schedule || {})
    ]);
    for (const key of Array.from(schedKeys).sort()) {
      const l = local.sm2Schedule[key];
      const r = remote.sm2Schedule[key];
      sm2Schedule[key] = l && r ? cloneData(pickNewer(l, r)) : cloneData(l || r);
    }

    return { deckProgress, sm2Schedule };
  }

  function createDefaultLabState() {
    return {
      readings: []
    };
  }

  function normalizeLabState(raw) {
    const base = raw && typeof raw === "object" ? raw : {};
    const readings = Array.isArray(base.readings)
      ? base.readings
          .filter(r => r && typeof r === "object" && r.id)
          .slice(0, 500)
          .map(r => ({
            id: clampStr(r.id, 64),
            value: Number.isFinite(Number(r.value)) ? Number(r.value) : 0,
            unit: clampStr(r.unit || "", 16),
            instrumentType: clampStr(r.instrumentType || "balance", 32, "balance"),
            sampleLabel: clampStr(r.sampleLabel || "", 80),
            sessionTag: clampStr(r.sessionTag || "", 80),
            wavelengthNm: Number.isFinite(Number(r.wavelengthNm)) ? Number(r.wavelengthNm) : null,
            tempC: Number.isFinite(Number(r.tempC)) ? Number(r.tempC) : null,
            source: r.source === "ocr" ? "ocr" : "manual",
            note: clampStr(r.note || "", 500),
            experimentId: r.experimentId ? clampStr(r.experimentId, 64) : null,
            timestamp: toEpochMs(r.timestamp, Date.now()),
            updatedAt: toEpochMs(r.updatedAt, Date.now()),
            deletedAt: typeof r.deletedAt === "number" && Number.isFinite(r.deletedAt) ? r.deletedAt : null
          }))
      : [];
    return { readings };
  }

  function mergeLabStates(localRaw, remoteRaw) {
    const local = normalizeLabState(localRaw);
    const remote = normalizeLabState(remoteRaw);
    const readings = mergeById(local.readings, remote.readings, (l, r) =>
      cloneData(pickNewer(l, r))
    );
    return { readings };
  }

  function createDefaultModulesState() {
    return {
      nutro: createDefaultNutroState(),
      pchem: createDefaultPchemState(),
      orgo: createDefaultOrgoState(),
      lab: createDefaultLabState()
    };
  }

  function normalizeModulesState(rawModules, legacyNutro) {
    const mods = rawModules && typeof rawModules === "object" ? rawModules : {};
    return {
      nutro: normalizeNutroState(mods.nutro ?? legacyNutro),
      pchem: normalizePchemState(mods.pchem),
      orgo: normalizeOrgoState(mods.orgo),
      lab: normalizeLabState(mods.lab)
    };
  }

  function mergeModulesStates(localModules, remoteModules) {
    const l = localModules && typeof localModules === "object" ? localModules : {};
    const r = remoteModules && typeof remoteModules === "object" ? remoteModules : {};
    return {
      nutro: mergeNutroStates(l.nutro, r.nutro),
      pchem: mergePchemStates(l.pchem, r.pchem),
      orgo: mergeOrgoStates(l.orgo, r.orgo),
      lab: mergeLabStates(l.lab, r.lab)
    };
  }

  function migrateState(raw, fallbackTs = Date.now()) {
    const base = raw && typeof raw === "object" ? raw : {};
    const rawSettings = base.settings && typeof base.settings === "object" ? base.settings : {};

    const settings = {
      name: typeof rawSettings.name === "string" && rawSettings.name.trim() ? clampStr(rawSettings.name.trim(), 40, "Friend") : "Friend",
      soundEnabled: rawSettings.soundEnabled !== undefined ? Boolean(rawSettings.soundEnabled) : true,
      pomodoro: normalizePomodoroSettings(rawSettings.pomodoro),
      onboardingDone: rawSettings.onboardingDone !== undefined ? Boolean(rawSettings.onboardingDone) : true,
      quickStartDismissed: Boolean(rawSettings.quickStartDismissed),
      activeExperimentId: rawSettings.activeExperimentId ? clampStr(rawSettings.activeExperimentId, 64) : null,
      updatedAt: toEpochMs(rawSettings.updatedAt, fallbackTs)
    };

    const habits = Array.isArray(base.habits)
      ? base.habits
          .filter(h => h && typeof h === "object" && h.id)
          .map(h => {
            const deletedAt = typeof h.deletedAt === "number" && Number.isFinite(h.deletedAt) ? h.deletedAt : null;
            const isMeasurable = h.type === "measurable";
            return {
              id: clampStr(h.id, 64),
              name: clampStr(h.name || "Habit", 80, "Habit"),
              emoji: clampStr(h.emoji || "🔥", 16, "🔥"),
              color: sanitizeHexColor(h.color, "#f5b942"),
              type: isMeasurable ? "measurable" : "yes_no",
              target: isMeasurable ? Math.max(1, Number(h.target) || 1) : 1,
              unit: isMeasurable ? clampStr(h.unit || "", 24) : "",
              checkins: normalizeCheckins(h.checkins),
              updatedAt: toEpochMs(h.updatedAt, deletedAt ?? fallbackTs),
              deletedAt
            };
          })
      : [];

    const todos = Array.isArray(base.todos)
      ? base.todos
          .filter(t => t && typeof t === "object" && t.id)
          .map(t => {
            const id = clampStr(t.id, 64);
            const createdAt = toEpochMs(t.createdAt, fallbackTs);
            const completedAt = typeof t.completedAt === "number" && Number.isFinite(t.completedAt) ? t.completedAt : null;
            const deletedAt = typeof t.deletedAt === "number" && Number.isFinite(t.deletedAt) ? t.deletedAt : null;
            const derivedTs = deletedAt ?? completedAt ?? createdAt;
            const dueDateMs = typeof t.dueDate === "string" && t.dueDate ? Date.parse(t.dueDate) : NaN;
            const dueDate = Number.isFinite(dueDateMs) ? new Date(dueDateMs).toISOString() : null;
            const hasReminder = Boolean(t.hasReminder && dueDate);
            const notificationId =
              Number.isInteger(t.notificationId) && t.notificationId > 0
                ? t.notificationId
                : hasReminder
                  ? computeTodoNotificationId(id)
                  : null;
            const tags = Array.isArray(t.tags)
              ? Array.from(
                  new Set(
                    t.tags
                      .map(tag => clampStr(String(tag || "").trim().toLowerCase(), 32))
                      .filter(Boolean)
                  )
                ).slice(0, 12)
              : [];
            let due = clampStr(t.due || "", 32);
            if (!due && dueDate) {
              due = dateKey(new Date(dueDateMs));
            }
            return {
              id,
              text: clampStr(t.text || "", 500),
              completed: Boolean(t.completed),
              completedAt,
              starred: Boolean(t.starred),
              due,
              dueDate,
              hasReminder,
              notificationId,
              tags,
              createdAt,
              updatedAt: toEpochMs(t.updatedAt, derivedTs),
              deletedAt
            };
          })
      : [];

    const routines = Array.isArray(base.routines)
      ? base.routines
          .filter(r => r && typeof r === "object" && r.id)
          .map(r => {
            const deletedAt = typeof r.deletedAt === "number" && Number.isFinite(r.deletedAt) ? r.deletedAt : null;
            const steps = Array.isArray(r.steps)
              ? r.steps.map((s, idx) => ({
                  id: clampStr(s?.id || `st_${idx + 1}`, 64),
                  title: clampStr(s?.title || "Step", 80, "Step"),
                  seconds: Math.max(0, Number(s?.seconds) || 0)
                }))
              : [];
            return {
              id: clampStr(r.id, 64),
              name: clampStr(r.name || "Routine", 80, "Routine"),
              emoji: clampStr(r.emoji || "⏱️", 16, "⏱️"),
              color: sanitizeHexColor(r.color, "#f5b942"),
              steps,
              completions: normalizeCompletions(r.completions),
              updatedAt: toEpochMs(r.updatedAt, deletedAt ?? fallbackTs),
              deletedAt
            };
          })
      : [];

    const reminders = Array.isArray(base.reminders)
      ? base.reminders
          .filter(rem => rem && typeof rem === "object" && rem.id)
          .map(rem => {
            const deletedAt = typeof rem.deletedAt === "number" && Number.isFinite(rem.deletedAt) ? rem.deletedAt : null;
            const durNum = Math.round(Number(rem.durationMin));
            const durationMin = Number.isFinite(durNum) ? Math.max(1, Math.min(120, durNum)) : 25;
            const timeStr = typeof rem.time === "string" && /^([01]?\d|2[0-3]):([0-5]\d)$/.test(rem.time.trim())
              ? rem.time.trim().split(":").map(p => p.padStart(2, "0")).join(":")
              : "09:00";
            const rawDays = Array.isArray(rem.days)
              ? Array.from(new Set(rem.days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))).sort((a, b) => a - b)
              : [];
            return {
              id: clampStr(rem.id, 64),
              task: clampStr(String(rem.task || "Focus").trim(), 80, "Focus") || "Focus",
              durationMin,
              time: timeStr,
              days: rawDays.length > 0 ? rawDays : [0, 1, 2, 3, 4, 5, 6],
              enabled: rem.enabled !== undefined ? Boolean(rem.enabled) : true,
              updatedAt: toEpochMs(rem.updatedAt, deletedAt ?? fallbackTs),
              deletedAt
            };
          })
      : [];

    const journal = {};
    if (base.journal && typeof base.journal === "object") {
      for (const [day, entry] of Object.entries(base.journal)) {
        if (!entry || typeof entry !== "object") continue;
        journal[clampStr(day, 32)] = {
          mood: clampStr(entry.mood || "", 32),
          win: clampStr(entry.win || "", 10000),
          grateful: clampStr(entry.grateful || "", 10000),
          focus: clampStr(entry.focus || "", 10000),
          note: clampStr(entry.note || "", 10000),
          updatedAt: toEpochMs(entry.updatedAt, fallbackTs)
        };
      }
    }

    const experiments = Array.isArray(base.experiments)
      ? base.experiments
          .filter(e => e && typeof e === "object" && e.id)
          .slice(0, 120)
          .map(e => ({
            id: clampStr(e.id, 64),
            title: clampStr(e.title || "Untitled run", 100, "Untitled run"),
            objective: clampStr(e.objective || "", 400),
            status: e.status === "done" ? "done" : "active",
            createdAt: toEpochMs(e.createdAt, fallbackTs),
            updatedAt: toEpochMs(e.updatedAt, fallbackTs),
            deletedAt: typeof e.deletedAt === "number" && Number.isFinite(e.deletedAt) ? e.deletedAt : null
          }))
      : [];

    const modules = normalizeModulesState(base.modules, base.nutro);

    return {
      version: SCHEMA_VERSION,
      settings,
      habits,
      todos,
      routines,
      reminders,
      journal,
      experiments,
      modules
    };
  }

  function mergeCheckins(localMap, remoteMap) {
    const merged = {};
    const keys = new Set([
      ...Object.keys(localMap || {}),
      ...Object.keys(remoteMap || {})
    ]);
    for (const key of Array.from(keys).sort()) {
      const val = Math.max(Number(localMap?.[key]) || 0, Number(remoteMap?.[key]) || 0);
      if (val > 0) merged[key] = val;
    }
    return merged;
  }

  function mergeCompletions(localMap, remoteMap) {
    const merged = {};
    const keys = new Set([
      ...Object.keys(localMap || {}),
      ...Object.keys(remoteMap || {})
    ]);
    for (const key of Array.from(keys).sort()) {
      if (localMap?.[key] || remoteMap?.[key]) {
        merged[key] = true;
      }
    }
    return merged;
  }

  function pickNewer(localObj, remoteObj) {
    const lTs = toEpochMs(localObj?.updatedAt, 0);
    const rTs = toEpochMs(remoteObj?.updatedAt, 0);
    if (rTs > lTs) return remoteObj;
    if (lTs > rTs) return localObj;
    if (remoteObj?.deletedAt && !localObj?.deletedAt) return remoteObj;
    return localObj;
  }

  function mergeById(localList, remoteList, combineFn) {
    const localMap = new Map();
    const remoteMap = new Map();
    const orderedIds = [];
    const seen = new Set();

    for (const item of localList) {
      localMap.set(item.id, item);
      if (!seen.has(item.id)) {
        seen.add(item.id);
        orderedIds.push(item.id);
      }
    }
    for (const item of remoteList) {
      remoteMap.set(item.id, item);
      if (!seen.has(item.id)) {
        seen.add(item.id);
        orderedIds.push(item.id);
      }
    }

    return orderedIds.map(id => {
      const l = localMap.get(id);
      const r = remoteMap.get(id);
      if (l && r) return combineFn(l, r);
      return cloneData(l || r);
    });
  }

  function mergeStates(localRaw, remoteRaw) {
    const local = migrateState(localRaw, 0);
    const remote = migrateState(remoteRaw, 0);

    const settings = cloneData(pickNewer(local.settings, remote.settings));

    const todos = mergeById(local.todos, remote.todos, (l, r) =>
      cloneData(pickNewer(l, r))
    );

    const habits = mergeById(local.habits, remote.habits, (l, r) => {
      const winner = cloneData(pickNewer(l, r));
      winner.checkins = mergeCheckins(l.checkins, r.checkins);
      winner.updatedAt = Math.max(toEpochMs(l.updatedAt, 0), toEpochMs(r.updatedAt, 0));
      return winner;
    });

    const routines = mergeById(local.routines, remote.routines, (l, r) => {
      const winner = cloneData(pickNewer(l, r));
      winner.completions = mergeCompletions(l.completions, r.completions);
      winner.updatedAt = Math.max(toEpochMs(l.updatedAt, 0), toEpochMs(r.updatedAt, 0));
      return winner;
    });

    const reminders = mergeById(local.reminders, remote.reminders, (l, r) =>
      cloneData(pickNewer(l, r))
    );

    const journal = {};
    const journalKeys = new Set([
      ...Object.keys(local.journal),
      ...Object.keys(remote.journal)
    ]);
    for (const day of Array.from(journalKeys).sort()) {
      const l = local.journal[day];
      const r = remote.journal[day];
      journal[day] = l && r ? cloneData(pickNewer(l, r)) : cloneData(l || r);
    }

    const experiments = mergeById(local.experiments || [], remote.experiments || [], (l, r) =>
      cloneData(pickNewer(l, r))
    );

    const modules = mergeModulesStates(local.modules, remote.modules);

    return {
      version: SCHEMA_VERSION,
      settings,
      habits,
      todos,
      routines,
      reminders,
      journal,
      experiments,
      modules
    };
  }

  function createDefaultState() {
    const today = dateKey();
    const now = Date.now();
    return {
      version: SCHEMA_VERSION,
      settings: {
        name: "Friend",
        soundEnabled: true,
        pomodoro: normalizePomodoroSettings(null),
        onboardingDone: false,
        quickStartDismissed: false,
        activeExperimentId: null,
        updatedAt: now
      },
      experiments: [],
      habits: [
        {
          id: "hab_1",
          name: "Deep Work",
          emoji: "🎯",
          color: "#f5b942",
          type: "measurable",
          target: 45,
          unit: "min",
          checkins: {},
          updatedAt: now,
          deletedAt: null
        },
        {
          id: "hab_2",
          name: "Hydrate",
          emoji: "💧",
          color: "#38bdf8",
          type: "measurable",
          target: 8,
          unit: "cups",
          checkins: {},
          updatedAt: now,
          deletedAt: null
        },
        {
          id: "hab_3",
          name: "Move / Stretch",
          emoji: "🏃",
          color: "#4ade80",
          type: "yes_no",
          target: 1,
          unit: "",
          checkins: {},
          updatedAt: now,
          deletedAt: null
        }
      ],
      todos: [
        {
          id: "td_1",
          text: "Review top 3 priorities for today",
          completed: false,
          completedAt: null,
          starred: true,
          due: today,
          dueDate: null,
          hasReminder: false,
          notificationId: null,
          tags: [],
          createdAt: now,
          updatedAt: now,
          deletedAt: null
        },
        {
          id: "td_2",
          text: "Set up my personal habits & routines",
          completed: false,
          completedAt: null,
          starred: false,
          due: "",
          dueDate: null,
          hasReminder: false,
          notificationId: null,
          tags: [],
          createdAt: now - 1000,
          updatedAt: now - 1000,
          deletedAt: null
        }
      ],
      routines: [
        {
          id: "rtn_1",
          name: "Morning Lab Prep",
          emoji: "☀️",
          color: "#f5b942",
          steps: [
            { id: "st_1", title: "Drink a glass of water", seconds: 60 },
            { id: "st_2", title: "Light stretch & breathe", seconds: 180 },
            { id: "st_3", title: "Write today's top focus", seconds: 120 }
          ],
          completions: {},
          updatedAt: now,
          deletedAt: null
        }
      ],
      reminders: [],
      journal: {},
      modules: createDefaultModulesState()
    };
  }

  let migratedOnLoad = false;

  function loadState() {
    let raw = "";
    try {
      if (window.ColdStartBridge && typeof window.ColdStartBridge.load === "function") {
        raw = window.ColdStartBridge.load() || "";
      }
    } catch (_) {}
    if (!raw) {
      try {
        raw = localStorage.getItem(STORAGE_KEY) || "";
      } catch (_) {}
    }
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Array.isArray(parsed.habits)) {
          migratedOnLoad = parsed.version !== SCHEMA_VERSION;
          return migrateState(parsed, Date.now());
        }
      } catch (_) {}
    }
    return createDefaultState();
  }

  function isFullStateObject(obj) {
    return Boolean(
      obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Array.isArray(obj.habits) &&
      obj.settings &&
      typeof obj.settings === "object"
    );
  }

  function ensureTaskNotificationPermission() {
    if (window.ColdStartNotifications && typeof window.ColdStartNotifications.ensurePermissions === "function") {
      return window.ColdStartNotifications.ensurePermissions();
    }
    return Promise.resolve("unsupported");
  }

  function cancelTodoNotification(task) {
    if (!task) return;
    if (window.ColdStartNotifications && typeof window.ColdStartNotifications.cancelTaskReminder === "function") {
      window.ColdStartNotifications.cancelTaskReminder(task.id, task.notificationId);
    }
  }

  function syncTaskReminders() {
    if (window.ColdStartNotifications && typeof window.ColdStartNotifications.syncAllTaskReminders === "function") {
      window.ColdStartNotifications.syncAllTaskReminders(state.todos || []);
    }
  }

  function markTaskDoneFromNotification(taskId) {
    const t = (state.todos || []).find(x => x.id === taskId && !x.deletedAt);
    if (!t) return null;
    const now = Date.now();
    t.completed = true;
    t.completedAt = now;
    t.updatedAt = now;
    cancelTodoNotification(t);
    saveState();
    if (!renderTodosList()) handleSyncedStateMerge();
    return t;
  }

  function snoozeTaskFromNotification(taskId, snoozedDate) {
    const t = (state.todos || []).find(x => x.id === taskId && !x.deletedAt);
    if (!t || !(snoozedDate instanceof Date) || Number.isNaN(snoozedDate.getTime())) return null;
    const patch = window.ColdStartNotifications && typeof window.ColdStartNotifications.buildSnoozedTaskPatch === "function"
      ? window.ColdStartNotifications.buildSnoozedTaskPatch(t.id, snoozedDate)
      : {
          due: dateKey(snoozedDate),
          dueDate: snoozedDate.toISOString(),
          hasReminder: true,
          completed: false,
          completedAt: null,
          notificationId: computeTodoNotificationId(t.id),
          updatedAt: Date.now()
        };
    Object.assign(t, patch);
    saveState();
    if (!renderTodosList()) handleSyncedStateMerge();
    return t;
  }

  function syncStateFromNativeStorage() {
    try {
      if (!window.ColdStartBridge || typeof window.ColdStartBridge.load !== "function") return;
      const raw = window.ColdStartBridge.load() || "";
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!isFullStateObject(parsed)) return;
      const prevJson = JSON.stringify(state);
      const merged = mergeStates(state, parsed);
      const nextJson = JSON.stringify(merged);
      if (nextJson === prevJson) return;
      state = merged;
      try { localStorage.setItem(STORAGE_KEY, nextJson); } catch (_) {}
      if (window.ColdStartCloud && typeof window.ColdStartCloud.queueSync === "function") {
        window.ColdStartCloud.queueSync();
      }
      if (window.StoichD1 && typeof window.StoichD1.queueSync === "function") {
        window.StoichD1.queueSync();
      }
      handleSyncedStateMerge();
    } catch (_) {}
  }

  function syncNativeReminders() {
    try {
      if (window.ColdStartBridge && typeof window.ColdStartBridge.syncReminders === "function") {
        const list = (state.reminders || [])
          .filter(r => !r.deletedAt && r.enabled)
          .map(r => {
            const [hour, minute] = String(r.time || "09:00").split(":").map(Number);
            const daysMask = Array.isArray(r.days)
              ? r.days.reduce((mask, d) => mask | (1 << d), 0)
              : 127;
            return {
              id: r.id,
              task: r.task,
              durationMin: r.durationMin,
              hour: Number.isFinite(hour) ? hour : 9,
              minute: Number.isFinite(minute) ? minute : 0,
              daysMask: daysMask || 127
            };
          });
        window.ColdStartBridge.syncReminders(JSON.stringify(list));
      }
    } catch (_) {}
    syncTaskReminders();
  }

  function saveState(modifiedEntity = null, options = {}) {
    if (isFullStateObject(modifiedEntity)) {
      state = migrateState(modifiedEntity, Date.now());
    } else if (modifiedEntity) {
      const now = Date.now();
      if (Array.isArray(modifiedEntity)) {
        modifiedEntity.forEach(item => {
          if (item && typeof item === "object") item.updatedAt = now;
        });
      } else if (typeof modifiedEntity === "object") {
        modifiedEntity.updatedAt = now;
      }
    }
    state.version = SCHEMA_VERSION;
    const raw = JSON.stringify(state);
    try {
      if (window.ColdStartBridge && typeof window.ColdStartBridge.save === "function") {
        window.ColdStartBridge.save(raw);
      }
    } catch (_) {}
    try {
      localStorage.setItem(STORAGE_KEY, raw);
    } catch (_) {}
    syncNativeReminders();
    if (!options?.skipSyncQueue) {
      if (window.ColdStartCloud && typeof window.ColdStartCloud.queueSync === "function") {
        window.ColdStartCloud.queueSync();
      }
      if (window.StoichD1 && typeof window.StoichD1.queueSync === "function") {
        window.StoichD1.queueSync();
      }
    }
  }

  let state = loadState();
  if (migratedOnLoad) {
    saveState(null, { skipSyncQueue: true });
  } else {
    syncNativeReminders();
  }

  function activeHabits() {
    return state.habits.filter(h => !h.deletedAt);
  }

  function activeTodos() {
    return state.todos.filter(t => !t.deletedAt);
  }

  function activeRoutines() {
    return state.routines.filter(r => !r.deletedAt);
  }

  function activeReminders() {
    return (state.reminders || []).filter(r => !r.deletedAt);
  }
  let currentTab = "workbench";
  let protocolSubTab = "habits"; // "habits" | "tasks" | "timers"
  let logSubTab = "notes"; // "notes" | "readings" | "score"
  let workbenchModule = ""; // "" | "pchem" | "orgo" | "lab-scan"
  let routinesSubTab = "pomodoro";
  let selectedJournalDate = dateKey();
  let selectedScoreDay = dateKey();
  let showCompletedTodos = false;
  const todoDraft = {
    text: "",
    due: "",
    starred: false,
    ignoreParsedSchedule: false,
    ignoredScheduleKey: ""
  };
  let pendingSyncRender = false;
  let toastTimer = null;

  // Routine Player State
  let player = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2000);
  }

  /* -------------------- Analytics & Momentum Calculations -------------------- */
  function habitValueOn(habit, key) {
    return Number(habit.checkins?.[key] || 0);
  }

  function isHabitDoneOn(habit, key) {
    const val = habitValueOn(habit, key);
    return habit.type === "measurable" ? val >= (Number(habit.target) || 1) : val >= 1;
  }

  function habitStreak(habit) {
    const today = dateKey();
    let streak = 0;
    let cursor = isHabitDoneOn(habit, today) ? today : shiftDateKey(today, -1);
    while (isHabitDoneOn(habit, cursor)) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
      if (streak > 999) break;
    }
    return streak;
  }

  function routineStreak(routine) {
    const today = dateKey();
    let streak = 0;
    let cursor = routine.completions?.[today] ? today : shiftDateKey(today, -1);
    while (routine.completions?.[cursor]) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
      if (streak > 999) break;
    }
    return streak;
  }

  function hasJournalContent(entry) {
    if (!entry) return false;
    return Boolean(
      entry.mood ||
      (entry.win && entry.win.trim()) ||
      (entry.grateful && entry.grateful.trim()) ||
      (entry.focus && entry.focus.trim()) ||
      (entry.note && entry.note.trim())
    );
  }

  function journalStreak() {
    const today = dateKey();
    let streak = 0;
    let cursor = hasJournalContent(state.journal[today]) ? today : shiftDateKey(today, -1);
    while (hasJournalContent(state.journal[cursor])) {
      streak++;
      cursor = shiftDateKey(cursor, -1);
      if (streak > 999) break;
    }
    return streak;
  }

  function dayScore(key) {
    let weightedSum = 0;
    let totalWeight = 0;
    const habits = activeHabits();
    const routines = activeRoutines();

    // Habits (55%)
    if (habits.length > 0) {
      let sum = 0;
      for (const h of habits) {
        const target = h.type === "measurable" ? Math.max(1, Number(h.target) || 1) : 1;
        sum += Math.min(1, habitValueOn(h, key) / target);
      }
      weightedSum += (sum / habits.length) * 55;
      totalWeight += 55;
    }

    // Routines (25%)
    if (routines.length > 0) {
      const done = routines.filter(r => Boolean(r.completions?.[key])).length;
      weightedSum += (done / routines.length) * 25;
      totalWeight += 25;
    }

    // Daily Journal (20%)
    weightedSum += (hasJournalContent(state.journal[key]) ? 1 : 0) * 20;
    totalWeight += 20;

    return totalWeight === 0 ? 0 : Math.round((weightedSum / totalWeight) * 100);
  }

  function momentumSummary() {
    const today = dateKey();
    const days7 = lastNDays(7, today);
    const scores7 = days7.map(k => ({ key: k, score: dayScore(k) }));
    const todayScore = scores7[scores7.length - 1].score;
    const avg7 = Math.round(scores7.reduce((a, b) => a + b.score, 0) / scores7.length);
    // Momentum blends today's action (45%) with 7-day consistency (55%)
    const momentum = Math.round(todayScore * 0.45 + avg7 * 0.55);
    const bestStreak = Math.max(0, ...activeHabits().map(habitStreak), ...activeRoutines().map(routineStreak));
    return { momentum, todayScore, avg7, scores7, bestStreak, jStreak: journalStreak() };
  }

  function greetingText() {
    const hr = new Date().getHours();
    const part = hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
    const name = (state.settings.name || "").trim();
    return name ? `${part}, ${name}` : part;
  }

  const UI_ICONS = {
    plus: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>`,
    check: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>`,
    x: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"></path></svg>`,
    moreHorizontal: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="1"></circle><circle cx="19" cy="12" r="1"></circle><circle cx="5" cy="12" r="1"></circle></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>`,
    chevronRightSm: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>`,
    bookOpen: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.5 3A3.5 3.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20H11V5.2A3.7 3.7 0 0 0 6.5 3Zm11 0A3.7 3.7 0 0 0 13 5.2V20h5.5a2.5 2.5 0 0 0 2.5-2.5v-11A3.5 3.5 0 0 0 17.5 3Z"></path></svg>`,
    penLine: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.86 3.49a2.5 2.5 0 0 1 3.54 3.54L9.27 18.16a2 2 0 0 1-.88.51l-3.95 1.13a.65.65 0 0 1-.8-.8l1.13-3.95a2 2 0 0 1 .51-.88L16.86 3.49ZM4 20.5a.75.75 0 0 1 .75-.75h15.5a.75.75 0 0 1 0 1.5H4.75a.75.75 0 0 1-.75-.75Z"></path></svg>`,
    dial: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.2-5.4 5.4a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 1.4-1.4l1.9 1.9 4.7-4.7a1 1 0 1 1 1.4 1.4Z"></path></svg>`,
    habitsSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm4.7 8.2-5.4 5.4a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 1.4-1.4l1.9 1.9 4.7-4.7a1 1 0 1 1 1.4 1.4Z"></path></svg>`,
    flameSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.5 2.3c.2-.3.7-.2.7.2 0 2.5 1.4 4.1 2.9 5.6C18.8 9.8 20 11.5 20 14a8 8 0 1 1-16 0c0-3.3 2-6.1 4.4-8.1.3-.2.7 0 .7.4-.1 1.2.4 2.3 1.2 3 .3-2.5 1.5-4.7 3.2-7Z"></path></svg>`,
    todosSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19 3H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3Zm-2.3 7.2-5.4 5.4a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 1 1 1.4-1.4l1.9 1.9 4.7-4.7a1 1 0 1 1 1.4 1.4Z"></path></svg>`,
    bookSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6.5 3A3.5 3.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20H11V5.2A3.7 3.7 0 0 0 6.5 3Zm11 0A3.7 3.7 0 0 0 13 5.2V20h5.5a2.5 2.5 0 0 0 2.5-2.5v-11A3.5 3.5 0 0 0 17.5 3Z"></path></svg>`,
    scoreSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 4a10 10 0 0 0-8.66 15 1.5 1.5 0 0 0 2.6-1.5 7 7 0 1 1 12.12 0 1.5 1.5 0 0 0 2.6 1.5A10 10 0 0 0 12 4Zm4.2 5.8a1.25 1.25 0 0 0-1.76 0l-3.1 3.1a2 2 0 1 0 2.82 2.82l3.1-3.1a1.25 1.25 0 0 0 0-1.76Z"></path></svg>`,
    trendSolid: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M4 5a1 1 0 0 1 1 1v11h14a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm15.7 3.3a1 1 0 0 1 0 1.4l-4.5 4.5a1 1 0 0 1-1.4 0L11 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 1 1.4 0l2.8 2.8 3.8-3.8a1 1 0 0 1 1.4 0Z"></path></svg>`,
    timerSolid: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M10 2h4a1 1 0 1 1 0 2h-4a1 1 0 1 1 0-2Zm2 4a8.5 8.5 0 1 0 8.5 8.5A8.5 8.5 0 0 0 12 6Zm3.4 11.4a1 1 0 0 1-1.4 0l-2.7-2.7a1 1 0 0 1-.3-.7v-4a1 1 0 1 1 2 0v3.6l2.4 2.4a1 1 0 0 1 0 1.4Z"></path></svg>`,
    routinesSolid: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M5 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5Zm3.5 5.5a1 1 0 0 1 1.5-.86l5.5 3.36a1 1 0 0 1 0 1.72L10 17.08a1 1 0 0 1-1.5-.86V9.5Z"></path></svg>`,
    bellSolid: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2a6.5 6.5 0 0 0-6.5 6.5v3.25l-1.36 2.72A1 1 0 0 0 5.03 16h13.94a1 1 0 0 0 .89-1.53L18.5 11.75V8.5A6.5 6.5 0 0 0 12 2Zm-2.5 16a2.5 2.5 0 0 0 5 0h-5Z"></path></svg>`,
    calendarSolid: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1V3a1 1 0 0 1 1-1Zm13 8H4v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9Z"></path></svg>`,
    starSolid: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 2.6a1 1 0 0 1 .9.56l2.42 4.9 5.4.79a1 1 0 0 1 .56 1.7l-3.91 3.81.92 5.38a1 1 0 0 1-1.45 1.05L12 18.25l-4.84 2.54a1 1 0 0 1-1.45-1.05l.92-5.38-3.91-3.81a1 1 0 0 1 .56-1.7l5.4-.79 2.42-4.9A1 1 0 0 1 12 2.6Z"></path></svg>`,
    starOutline: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.6 5.27 5.82.85-4.21 4.1 1 5.79L12 16.27 6.79 19l1-5.79-4.21-4.1 5.82-.85L12 3Z"></path></svg>`,
    playSolid: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M7.5 4.9a1.2 1.2 0 0 1 1.82-1.02l10.2 6.1a1.2 1.2 0 0 1 0 2.04l-10.2 6.1A1.2 1.2 0 0 1 7.5 17.1V4.9Z"></path></svg>`
  };

  const MOOD_ICONS = {
    energized: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.3 2.4a1 1 0 0 1 1.7.7v6.4h4.5a1 1 0 0 1 .8 1.6l-8.6 11a1 1 0 0 1-1.7-.7V15H5.5a1 1 0 0 1-.8-1.6l8.6-11Z"></path></svg>`,
    calm: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M19.5 4.2a1 1 0 0 1 .7 1c-.2 6.9-4.4 12.1-11.2 12.8l-2.6 2.6a1 1 0 1 1-1.4-1.4l2.3-2.3A7.5 7.5 0 0 1 14.5 5.2c1.6-.6 3.4-.9 5-1Z"></path></svg>`,
    focused: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 4a6 6 0 1 1-6 6 6 6 0 0 1 6-6Zm0 3.5a2.5 2.5 0 1 0 2.5 2.5A2.5 2.5 0 0 0 12 9.5Z"></path></svg>`,
    tired: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M13.5 3.1a9 9 0 1 0 7.4 14.3 1 1 0 0 0-1.15-1.5 7 7 0 0 1-8.75-8.75 1 1 0 0 0-1.5-1.15 9.1 9.1 0 0 1 4-2.9Z"></path></svg>`,
    stressed: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7.5 16h9.7a4.3 4.3 0 0 0 .5-8.57A5.5 5.5 0 0 0 7.12 6.2 4.9 4.9 0 0 0 7.5 16Zm1 2.2a1 1 0 0 1 1.4.2l.6.8a1 1 0 0 1-1.6 1.2l-.6-.8a1 1 0 0 1 .2-1.4Zm5 0a1 1 0 0 1 1.4.2l.6.8a1 1 0 0 1-1.6 1.2l-.6-.8a1 1 0 0 1 .2-1.4Z"></path></svg>`
  };

  function iconSvg(name) {
    return UI_ICONS[name] || "";
  }

  function moodIconSvg(moodId) {
    return MOOD_ICONS[moodId] || "";
  }

  function ringSvg(percent, size = 112, stroke = 7) {
    const cx = size / 2;
    const cy = size / 2;
    const outerR = size / 2 - 2;
    const tickInset = 8;
    const r = (size - stroke) / 2 - tickInset;
    const c = 2 * Math.PI * r;
    const offset = c - (Math.max(0, Math.min(100, percent)) / 100) * c;
    const ticks = Array.from({ length: 12 }, (_, idx) => {
      const deg = idx * 30;
      const major = idx % 3 === 0;
      const len = major ? 5 : 3;
      const cls = major ? "ring-tick ring-tick--major" : "ring-tick";
      return `<line class="${cls}" x1="${cx}" y1="${(cx - outerR).toFixed(2)}" x2="${cx}" y2="${(cx - outerR + len).toFixed(2)}" transform="rotate(${deg} ${cx} ${cy})"></line>`;
    }).join("");
    return `
      <svg class="ring-svg" viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <g class="ring-ticks">${ticks}</g>
        <g class="ring-arcs" transform="rotate(-90 ${cx} ${cy})">
          <circle class="ring-track" cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" stroke-width="${stroke}"></circle>
          <circle class="ring-fill" cx="${cx}" cy="${cy}" r="${r.toFixed(2)}" stroke-width="${stroke}"
            stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
        </g>
      </svg>`;
  }

  /* -------------------- Stoich Unified Module Island Bridge -------------------- */
  window.StoichModules = window.StoichModules || {};

  const MODULE_REGISTRY = {
    pchem: {
      id: "pchem",
      stateKey: "pchem",
      title: "Physical Chemistry",
      cssHref: "./modules/pchem/pchem-island.css",
      jsSrc: "./modules/pchem/pchem-island.js"
    },
    orgo: {
      id: "orgo",
      stateKey: "orgo",
      title: "Organic Mechanisms",
      cssHref: "./modules/orgo/orgo-island.css",
      jsSrc: "./modules/orgo/orgo-island.js"
    },
    "lab-scan": {
      id: "lab-scan",
      stateKey: "lab",
      title: "Lab Reading Scanner",
      cssHref: "./modules/lab-scan/lab-scan-island.css",
      jsSrc: "./modules/lab-scan/lab-scan-island.js"
    }
  };

  const moduleLoadPromises = new Map();
  const moduleSubscribers = {
    pchem: new Set(),
    orgo: new Set(),
    lab: new Set()
  };
  let activeWorkbenchMountedId = "";
  let pendingTransfer = null;

  function ensureModulesContainer() {
    if (!state.modules || typeof state.modules !== "object") {
      state.modules = createDefaultModulesState();
    }
    return state.modules;
  }

  function getModuleStateSlice(stateKey) {
    const mods = ensureModulesContainer();
    if (stateKey === "pchem") return cloneData(mods.pchem || createDefaultPchemState());
    if (stateKey === "orgo") return cloneData(mods.orgo || createDefaultOrgoState());
    if (stateKey === "lab") return cloneData(mods.lab || createDefaultLabState());
    return {};
  }

  function saveModuleStateSlice(stateKey, nextSlice) {
    const mods = ensureModulesContainer();
    if (stateKey === "pchem") mods.pchem = normalizePchemState(nextSlice);
    else if (stateKey === "orgo") mods.orgo = normalizeOrgoState(nextSlice);
    else if (stateKey === "lab") mods.lab = normalizeLabState(nextSlice);
    saveState();
  }

  function notifyModuleSubscribers(stateKey = null) {
    const keys = stateKey ? [stateKey] : Object.keys(moduleSubscribers);
    for (const k of keys) {
      const subs = moduleSubscribers[k];
      if (!subs || subs.size === 0) continue;
      const snap = getModuleStateSlice(k);
      subs.forEach(fn => {
        try { fn(snap); } catch (_) {}
      });
    }
  }

  function upsertProtocolHabits(rules) {
    if (!Array.isArray(rules) || rules.length === 0) return 0;
    const now = Date.now();
    let count = 0;
    for (const rule of rules) {
      if (!rule || !rule.id || !rule.name) continue;
      const id = clampStr(rule.id, 64);
      const existing = state.habits.find(h => h.id === id);
      if (existing) {
        existing.name = clampStr(rule.name, 80, existing.name);
        if (rule.emoji) existing.emoji = clampStr(rule.emoji, 16, existing.emoji);
        if (rule.color) existing.color = sanitizeHexColor(rule.color, existing.color);
        existing.type = rule.type === "measurable" ? "measurable" : "yes_no";
        existing.target = existing.type === "measurable" ? Math.max(1, Number(rule.target) || 1) : 1;
        existing.unit = existing.type === "measurable" ? clampStr(rule.unit || "", 24) : "";
        existing.deletedAt = null;
        existing.updatedAt = now;
      } else {
        state.habits.unshift({
          id,
          name: clampStr(rule.name, 80, "Protocol Rule"),
          emoji: clampStr(rule.emoji || "🧪", 16, "🧪"),
          color: sanitizeHexColor(rule.color || "#10B981", "#10B981"),
          type: rule.type === "measurable" ? "measurable" : "yes_no",
          target: rule.type === "measurable" ? Math.max(1, Number(rule.target) || 1) : 1,
          unit: rule.type === "measurable" ? clampStr(rule.unit || "", 24) : "",
          checkins: {},
          updatedAt: now,
          deletedAt: null
        });
      }
      count++;
    }
    if (count > 0) {
      saveState();
      showToast(`Saved ${count} rule${count === 1 ? "" : "s"} to Protocol`);
    }
    return count;
  }

  function appendToTodayLabNote(markdown) {
    const text = String(markdown || "").trim();
    if (!text) return false;
    const today = dateKey();
    const cur = state.journal[today] || { mood: "", win: "", grateful: "", focus: "", note: "", updatedAt: Date.now() };
    cur.note = cur.note && cur.note.trim() ? `${cur.note.trimEnd()}\n\n${text}` : text;
    cur.updatedAt = Date.now();
    state.journal[today] = cur;
    saveState(cur);
    showToast("Inserted into today's Lab Notes");
    return true;
  }

  function openModuleWithPayload(targetModuleId, subRoute = "", payload = null) {
    pendingTransfer = payload ? { moduleId: targetModuleId, payload } : null;
    if (MODULE_REGISTRY[targetModuleId]) {
      navigateToTab("workbench", { recordHistory: true, subRoute: targetModuleId });
    }
  }

  function getActiveExperiment() {
    const id = state.settings?.activeExperimentId;
    if (!id) return null;
    const found = (state.experiments || []).find(e => e.id === id && !e.deletedAt);
    return found ? { id: found.id, title: found.title } : null;
  }

  function startLabTimer(opts) {
    const task = clampStr(opts?.task || "Lab Timer", 80, "Lab Timer");
    const durationMin = Math.min(240, Math.max(1, Math.round(Number(opts?.durationMin) || 15)));
    routinesSubTab = "pomodoro";
    navigateToTab("protocol", { recordHistory: true, subRoute: "timers" });
    if (window.ColdStartPomodoro && typeof window.ColdStartPomodoro.openFromNotification === "function") {
      window.ColdStartPomodoro.openFromNotification({ task, durationMin, autoStart: true });
      showToast(`Started ${durationMin}m timer: ${task}`);
    }
  }

  function addProtocolTask(text) {
    const cleaned = clampStr(text || "", 160);
    if (!cleaned) return false;
    const now = Date.now();
    const exp = getActiveExperiment();
    state.todos.unshift({
      id: uid("todo"),
      text: exp ? `[${exp.title}] ${cleaned}`.slice(0, 160) : cleaned,
      completed: false,
      priority: "med",
      category: "lab",
      due: dateKey(),
      dueDate: null,
      hasReminder: false,
      notificationId: 0,
      completedAt: null,
      updatedAt: now,
      deletedAt: null
    });
    saveState();
    showToast(`Added task: ${cleaned}`);
    return true;
  }

  function getLabReadingsForBridge() {
    return (ensureModulesContainer().lab?.readings || [])
      .filter(r => !r.deletedAt)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }

  async function lookupCompoundsForBridge(query) {
    if (!window.StoichD1 || typeof window.StoichD1.lookupCompounds !== "function") {
      throw new Error("D1 sync module unavailable");
    }
    const res = await window.StoichD1.lookupCompounds(query, { limit: 10 });
    return Array.isArray(res?.items) ? res.items : [];
  }

  let scanPhotosMap = {};
  let activeLightboxRevoke = null;

  function refreshScanPhotosCache(shouldRender = false) {
    if (!window.StoichD1 || typeof window.StoichD1.listAllScanPhotosMap !== "function") {
      scanPhotosMap = {};
      return Promise.resolve();
    }
    return window.StoichD1.listAllScanPhotosMap().then(map => {
      scanPhotosMap = map || {};
      if (shouldRender && (currentTab === "log" && (logSubTab === "readings" || logSubTab === "notes"))) {
        render();
      }
    }).catch(() => {});
  }

  function renderScanThumbRow(targetType, targetId) {
    const photos = scanPhotosMap[`${targetType}:${targetId}`] || [];
    if (!photos.length) return "";
    return `<div class="scan-photo-strip">${photos.map(p => `
      <button type="button" class="scan-thumb-btn" data-action="open-scan-photo" data-photo-id="${esc(p.id)}" title="${p.uploaded ? "Synced to R2 vault" : "Stored locally (pending upload)"}">
        ${p.thumbDataUrl
          ? `<img class="scan-thumb-img" src="${p.thumbDataUrl}" alt="Attached lab photo" />`
          : `<span class="scan-thumb-placeholder">IMG</span>`}
        <span class="scan-thumb-dot ${p.uploaded ? "is-synced" : ""}"></span>
      </button>
    `).join("")}</div>`;
  }

  function openScanPhotoModal(photoId) {
    if (!window.StoichD1 || typeof window.StoichD1.getScanPhotoObjectUrl !== "function") {
      showToast("Photo vault unavailable");
      return;
    }
    if (activeLightboxRevoke) {
      try { activeLightboxRevoke(); } catch (_) {}
      activeLightboxRevoke = null;
    }
    openModal(`
      <div class="modal-head">
        <h3>Lab Photo</h3>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">×</button>
      </div>
      <div id="scan-lightbox-body" class="scan-lightbox-wrap">
        <p style="margin:0;font-size:13px;color:var(--text-sec)">Loading photo…</p>
      </div>
    `);
    const body = document.getElementById("scan-lightbox-body");
    window.StoichD1.getScanPhotoObjectUrl(photoId).then(({ url, revoke, record, isThumbOnly }) => {
      activeLightboxRevoke = revoke;
      if (!body || !document.body.contains(body)) {
        try { revoke(); } catch (_) {}
        return;
      }
      const kb = record.sizeBytes ? `${Math.max(1, Math.round(record.sizeBytes / 1024))} KB` : "";
      const dims = record.width && record.height ? `${record.width}×${record.height}` : "";
      const syncLabel = record.uploaded ? "Synced to R2" : "Stored locally · pending upload";
      body.innerHTML = `
        <img class="scan-lightbox-img" src="${url}" alt="${esc(record.caption || "Lab photo")}" />
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
          <div style="font-size:12px;color:var(--text-sec)">
            ${esc(record.caption || record.targetType)}${dims ? ` · ${dims}` : ""}${kb ? ` · ${kb}` : ""}${isThumbOnly ? " · Thumbnail only (offline)" : ""}
          </div>
          <span class="wb-badge ${record.uploaded ? "wb-badge--live" : ""}">${syncLabel}</span>
        </div>
        ${record.ocrText ? `<pre class="scan-ocr-box">${esc(record.ocrText)}</pre>` : ""}
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end">
          <a class="btn-ghost btn-sm" href="${url}" download="${esc(record.id)}.jpg" style="text-decoration:none">Download</a>
          <button type="button" class="btn-danger btn-sm" id="scan-lightbox-del">Delete</button>
          <button type="button" class="btn-gold btn-sm" data-action="close-modal">Close</button>
        </div>
      `;
      body.querySelector("[data-action='close-modal']")?.addEventListener("click", closeModal);
      body.querySelector("#scan-lightbox-del")?.addEventListener("click", async () => {
        await window.StoichD1.deleteScanPhoto(photoId);
        await refreshScanPhotosCache(false);
        closeModal();
        render();
        showToast("Photo removed");
      });
    }).catch(err => {
      if (body) {
        body.innerHTML = `<p style="margin:0;font-size:13px;color:var(--danger)">${esc(err?.message || "Could not load photo")}</p>
          <div style="display:flex;justify-content:flex-end"><button type="button" class="btn-ghost btn-sm" data-action="close-modal">Close</button></div>`;
        body.querySelector("[data-action='close-modal']")?.addEventListener("click", closeModal);
      }
    });
  }

  function createModuleBridge(moduleId, initialSubRoute = "") {
    const meta = MODULE_REGISTRY[moduleId];
    const stateKey = meta ? meta.stateKey : moduleId;
    return {
      moduleId,
      getModuleState: () => getModuleStateSlice(stateKey),
      saveModuleState: next => saveModuleStateSlice(stateKey, next),
      subscribe: listener => {
        const set = moduleSubscribers[stateKey];
        if (!set || typeof listener !== "function") return () => {};
        set.add(listener);
        return () => set.delete(listener);
      },
      showToast,
      upsertProtocolHabits,
      appendToTodayLabNote,
      openModuleWithPayload,
      startLabTimer,
      addProtocolTask,
      getLabReadings: getLabReadingsForBridge,
      getActiveExperiment,
      lookupCompounds: lookupCompoundsForBridge,
      saveScanPhoto: opts => window.StoichD1?.saveScanPhoto ? window.StoichD1.saveScanPhoto(opts) : Promise.resolve(null),
      listScanPhotos: opts => window.StoichD1?.listScanPhotos ? window.StoichD1.listScanPhotos(opts) : Promise.resolve([]),
      openScanPhoto: openScanPhotoModal,
      subscribePhotos: listener => window.StoichD1?.onPhotosChange ? window.StoichD1.onPhotosChange(listener) : (() => {}),
      initialSubRoute,
      onSubRouteChange: () => {}
    };
  }

  function parseAppHash(hashStr) {
    const raw = String(hashStr || "").replace(/^#/, "").trim();
    if (!raw || /access_token=|error=/i.test(raw)) return null;
    const lower = raw.toLowerCase();
    if (lower === "solver" || lower.startsWith("solver/") || lower === "nutro" || lower.startsWith("nutro/")) {
      return { tab: "workbench", subRoute: "" };
    }
    if (lower === "workbench" || lower.startsWith("workbench/")) {
      const mod = lower.slice(10);
      return {
        tab: "workbench",
        subRoute: ["pchem", "orgo", "lab-scan"].includes(mod) ? mod : ""
      };
    }
    if (lower === "protocol" || lower.startsWith("protocol/")) {
      const sub = lower.slice(9);
      return {
        tab: "protocol",
        subRoute: ["habits", "tasks", "timers"].includes(sub) ? sub : "habits"
      };
    }
    if (lower === "log" || lower.startsWith("log/")) {
      const sub = lower.slice(4);
      return {
        tab: "log",
        subRoute: ["notes", "readings", "score"].includes(sub) ? sub : "notes"
      };
    }
    // Legacy ColdStarter hash aliases
    if (lower === "today") return { tab: "protocol", subRoute: "habits" };
    if (lower === "todos") return { tab: "protocol", subRoute: "tasks" };
    if (lower === "routines") return { tab: "protocol", subRoute: "timers" };
    if (lower === "journal") return { tab: "log", subRoute: "notes" };
    if (lower === "score") return { tab: "log", subRoute: "score" };
    return null;
  }

  function syncHashForCurrentTab(subRoute = "") {
    if (typeof window === "undefined") return;
    if (/access_token=|error=/i.test(String(location.hash || ""))) return;
    let nextHash = `#${currentTab}`;
    if (currentTab === "workbench") {
      nextHash = workbenchModule ? `#workbench/${workbenchModule}` : "#workbench";
    } else if (currentTab === "protocol") {
      nextHash = protocolSubTab && protocolSubTab !== "habits" ? `#protocol/${protocolSubTab}` : "#protocol";
    } else if (currentTab === "log") {
      nextHash = logSubTab && logSubTab !== "notes" ? `#log/${logSubTab}` : "#log";
    }
    if (location.hash !== nextHash) {
      try {
        history.replaceState(null, "", `${location.pathname}${location.search}${nextHash}`);
      } catch (_) {}
    }
  }

  function resolveGlobalModule(moduleId) {
    if (window.StoichModules?.[moduleId]?.mount) {
      return window.StoichModules[moduleId];
    }
    return null;
  }

  function ensureModuleLoaded(moduleId) {
    const existing = resolveGlobalModule(moduleId);
    if (existing) return Promise.resolve(existing);
    if (moduleLoadPromises.has(moduleId)) return moduleLoadPromises.get(moduleId);

    const meta = MODULE_REGISTRY[moduleId];
    if (!meta) return Promise.reject(new Error(`Unknown Stoich module: ${moduleId}`));

    const promise = new Promise((resolve, reject) => {
      if (!document.querySelector(`link[data-stoich-mod-css="${moduleId}"]`)) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = meta.cssHref;
        link.dataset.stoichModCss = moduleId;
        document.head.appendChild(link);
      }

      const script = document.createElement("script");
      script.src = meta.jsSrc;
      script.async = true;
      script.dataset.stoichModJs = moduleId;
      script.onload = () => {
        const mod = resolveGlobalModule(moduleId);
        if (mod) {
          resolve(mod);
        } else {
          moduleLoadPromises.delete(moduleId);
          reject(new Error(`Module ${moduleId} loaded without window.StoichModules.${moduleId}.mount`));
        }
      };
      script.onerror = () => {
        moduleLoadPromises.delete(moduleId);
        script.remove();
        reject(new Error(`Module ${moduleId} bundle not built yet (${meta.jsSrc})`));
      };
      document.body.appendChild(script);
    });

    moduleLoadPromises.set(moduleId, promise);
    return promise;
  }

  function renderWorkbenchStub(host, moduleId) {
    const specs = {
      pchem: {
        phase: "Phase 2",
        title: "Physical Chemistry Calculators",
        desc: "Zero-bloat pure TypeScript lab suite synced to state.modules.pchem.",
        bullets: [
          "Nested hydrate & coordination formula parser + rational equation balancer",
          "Solve-for-any-variable Dilution, Molarity/Molality/ppm, and Henderson-Hasselbalch buffers",
          "Gibbs ΔG = ΔH − TΔS, ΔG° = −RT ln K, 0th/1st/2nd-order kinetics SVG curves & Arrhenius Ea"
        ]
      },
      orgo: {
        phase: "Phase 3",
        title: "Organic Mechanism Trainer",
        desc: "Touch-friendly SVG curved-arrow electron pushing backed by declarative JSON decks and SM-2 spaced repetition.",
        bullets: [
          "Pre-authored 360×240 SVG graphs with addressable atoms, bonds, lone pairs & dashed forming-bond guides",
          "2e⁻ full-head (→) and 1e⁻ fish-hook (⇀) curved arrows with live drawn-arrows list",
          "Watch, Practice (progressive hints & commonMistakes feedback), and Exam modes (~20 starter reactions)"
        ]
      },
      "lab-scan": {
        phase: "Phase 4",
        title: "On-Device Lab Reading Scanner",
        desc: "100% offline Android ML Kit OCR for balances, pH meters, and spectrophotometers with Web manual-entry fallback.",
        bullets: [
          "Bundled com.google.mlkit:text-recognition + ROI crop box + 7-segment LCD sanitizer",
          "Experiment/Session grouping with inline replicate stats (n, mean ± SD, %RSD)",
          "One-tap Send to PChem, CSV/Markdown export, and Insert Table into Today's Lab Note"
        ]
      }
    };
    const info = specs[moduleId] || specs.pchem;
    host.innerHTML = `
      <div class="wb-back-bar">
        <button type="button" class="wb-back-btn" data-action="wb-back">← Workbench</button>
        <span class="wb-module-meta">${esc(info.phase)}</span>
      </div>
      <section class="wb-stub-card">
        <h3>${esc(info.title)}</h3>
        <p>${esc(info.desc)}</p>
        <ul class="wb-stub-list">
          ${info.bullets.map(b => `<li>${esc(b)}</li>`).join("")}
        </ul>
      </section>
    `;
    host.querySelector("[data-action='wb-back']")?.addEventListener("click", () => {
      workbenchModule = "";
      syncHashForCurrentTab();
      render();
    });
  }

  function unmountActiveWorkbenchModule() {
    if (!activeWorkbenchMountedId) return;
    const prev = resolveGlobalModule(activeWorkbenchMountedId);
    try { prev?.unmount?.(); } catch (_) {}
    activeWorkbenchMountedId = "";
  }

  function activateWorkbenchModule(moduleId) {
    const host = document.getElementById("workbench-module-host");
    if (!host) return;
    if (activeWorkbenchMountedId && activeWorkbenchMountedId !== moduleId) {
      unmountActiveWorkbenchModule();
    }
    const meta = MODULE_REGISTRY[moduleId];
    const moduleHints = {
      pchem: "118 IUPAC elements · Offline",
      orgo: "6 decks · 20 mechanisms · SM-2",
      "lab-scan": "On-device capture · Offline"
    };
    host.innerHTML = `
      <div class="wb-back-bar">
        <button type="button" class="wb-back-btn" data-action="wb-back">← Workbench</button>
        <span class="wb-module-meta">${esc(moduleHints[moduleId] || "Offline module")}</span>
      </div>
      <div id="wb-island-inner" class="module-loading-shell">Loading ${esc(meta?.title || moduleId)}…</div>
    `;
    host.querySelector("[data-action='wb-back']")?.addEventListener("click", () => {
      unmountActiveWorkbenchModule();
      workbenchModule = "";
      syncHashForCurrentTab();
      render();
    });

    ensureModuleLoaded(moduleId)
      .then(mod => {
        if (currentTab !== "workbench" || workbenchModule !== moduleId) return;
        const inner = host.querySelector("#wb-island-inner");
        if (!inner) return;
        inner.className = "";
        inner.innerHTML = "";
        mod.mount(inner, createModuleBridge(moduleId, ""));
        activeWorkbenchMountedId = moduleId;
        if (pendingTransfer && pendingTransfer.moduleId === moduleId) {
          const payload = pendingTransfer.payload;
          pendingTransfer = null;
          try { mod.receiveTransfer?.(payload); } catch (_) {}
        }
      })
      .catch(() => {
        if (currentTab === "workbench" && workbenchModule === moduleId) {
          renderWorkbenchStub(host, moduleId);
        }
      });
  }

  /* -------------------- Render Header & Navigation -------------------- */
  function updateHeader() {
    const wbTitles = {
      pchem: "Physical Chemistry",
      orgo: "Organic Mechanisms",
      "lab-scan": "Lab Reading Scanner"
    };
    const protoTitles = {
      habits: "Protocol · Habits",
      tasks: "Protocol · Tasks",
      timers: routinesSubTab === "pomodoro" ? "Protocol · Focus Timer" : "Protocol · Routines"
    };
    const logTitles = {
      notes: "Lab Log · Notes",
      readings: "Lab Log · Readings",
      score: "Lab Log · Score"
    };
    const titles = {
      workbench: workbenchModule ? (wbTitles[workbenchModule] || "Workbench") : "Workbench",
      protocol: protoTitles[protocolSubTab] || "Protocol",
      log: logTitles[logSubTab] || "Lab Log"
    };
    const crumbs = {
      workbench: workbenchModule ? `Workbench / ${wbTitles[workbenchModule] || workbenchModule}` : "Workbench",
      protocol: protoTitles[protocolSubTab] || "Protocol",
      log: logTitles[logSubTab] || "Lab Log"
    };
    const activeCrumb = crumbs[currentTab] || "Workbench";
    document.getElementById("topbar-title").textContent = "Stoich";
    document.title = `Stoich — ${activeCrumb}`;
    const crumbEl = document.getElementById("desktop-crumb");
    if (crumbEl) crumbEl.textContent = activeCrumb;
    document.getElementById("topbar-date").textContent = new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric"
    });
    document.querySelectorAll(".nav-item").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === currentTab);
    });
  }

  function isEditableElement(el) {
    if (!el || el === document.body) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;
    if (tag === "INPUT") {
      const type = String(el.type || "text").toLowerCase();
      return !["button", "submit", "reset", "checkbox", "radio", "hidden"].includes(type);
    }
    return false;
  }

  function hasFocusedMainInput(container = document.getElementById("main-content")) {
    const active = document.activeElement;
    return Boolean(container && active && container.contains(active) && isEditableElement(active));
  }

  function handleSyncedStateMerge() {
    notifyModuleSubscribers();
    if (currentTab === "workbench" && workbenchModule) {
      return;
    }
    if (currentTab === "protocol" && protocolSubTab === "tasks") {
      const listContainer = document.getElementById("todo-list-container");
      if (listContainer) {
        if (hasFocusedMainInput(listContainer)) {
          pendingSyncRender = true;
          return;
        }
        renderTodosList();
        return;
      }
    }
    if (hasFocusedMainInput()) {
      pendingSyncRender = true;
      return;
    }
    render();
  }

  function renderWorkbenchTab() {
    const mods = ensureModulesContainer();
    const pinnedCount = (mods.pchem?.pinnedCalcs || []).filter(c => !c.deletedAt).length;
    const today = dateKey();
    const dueOrgo = Object.values(mods.orgo?.sm2Schedule || {}).filter(
      s => s && s.dueDate && s.dueDate <= today
    ).length;
    const todayReadings = (mods.lab?.readings || []).filter(
      r => !r.deletedAt && dateKey(new Date(r.timestamp || 0)) === today
    ).length;

    const activeExp = getActiveExperiment();
    const expList = (state.experiments || []).filter(e => !e.deletedAt);
    const activeRunBar = `
      <div class="card" style="padding:10px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px">
        <div style="display:flex;align-items:center;gap:8px;min-width:0">
          <span class="wb-badge ${activeExp ? "wb-badge--live" : ""}">${activeExp ? "Active run" : "No active run"}</span>
          <span style="font-size:13px;font-weight:500;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${activeExp ? esc(activeExp.title) : "Link readings, calcs & notes to one experiment"}</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center">
          ${expList.length > 0 ? `<select id="wb-run-select" aria-label="Select active experiment run" class="input" style="height:30px;padding:0 8px;font-size:12px;width:auto;max-width:170px">
            <option value="">None</option>
            ${expList.map(e => `<option value="${esc(e.id)}"${e.id === activeExp?.id ? " selected" : ""}>${esc(e.title)}</option>`).join("")}
          </select>` : ""}
          <button type="button" class="btn-ghost btn-sm" data-action="open-new-run">+ Run</button>
          ${activeExp ? `<button type="button" class="btn-ghost btn-sm" data-action="open-run-dossier">Dossier →</button>` : ""}
        </div>
      </div>
    `;

    return `
      <div class="wb-shell">
        <div class="wb-header">
          <h2 class="wb-title">Chemistry Workbench</h2>
          <p class="wb-subtitle">Local calculators, mechanism drills, and instrument capture</p>
        </div>
        ${activeRunBar}
        <div class="wb-grid">
          <button type="button" class="wb-card" data-action="open-wb-module" data-module="pchem">
            <div class="wb-card-top">
              <span class="wb-card-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M9 3h6M10 3v5.4L4.7 17.5A2.2 2.2 0 0 0 6.6 21h10.8a2.2 2.2 0 0 0 1.9-3.5L14 8.4V3"></path>
                  <path d="M8.5 14h7"></path>
                </svg>
              </span>
              <span class="wb-badge ${pinnedCount > 0 ? "wb-badge--live" : ""}">${pinnedCount} pinned</span>
            </div>
            <h3 class="wb-card-title">Physical Chemistry</h3>
            <p class="wb-card-desc">Hydrate formula parser, rational equation balancer, buffers, Gibbs ΔG, and integrated rate laws.</p>
            <div class="wb-card-foot">
              <span>118 IUPAC elements</span>
              <span class="wb-card-foot-cta">Open →</span>
            </div>
          </button>

          <button type="button" class="wb-card" data-action="open-wb-module" data-module="orgo">
            <div class="wb-card-top">
              <span class="wb-card-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 17 9 11l5 4 6-8"></path>
                  <path d="M16 7h4v4"></path>
                  <circle cx="9" cy="11" r="1.5"></circle>
                  <circle cx="14" cy="15" r="1.5"></circle>
                </svg>
              </span>
              <span class="wb-badge ${dueOrgo > 0 ? "wb-badge--live" : ""}">${dueOrgo} due today</span>
            </div>
            <h3 class="wb-card-title">Organic Mechanisms</h3>
            <p class="wb-card-desc">Interactive 2e⁻ and 1e⁻ curved-arrow drills with regioselectivity diagnostics and SM-2 scheduling.</p>
            <div class="wb-card-foot">
              <span>6 decks · 20 mechanisms</span>
              <span class="wb-card-foot-cta">Open →</span>
            </div>
          </button>

          <button type="button" class="wb-card" data-action="open-wb-module" data-module="lab-scan">
            <div class="wb-card-top">
              <span class="wb-card-icon">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2"></path>
                  <rect x="7" y="8" width="10" height="8" rx="1.5"></rect>
                </svg>
              </span>
              <span class="wb-badge ${todayReadings > 0 ? "wb-badge--live" : ""}">${todayReadings} logged today</span>
            </div>
            <h3 class="wb-card-title">Lab Reading Scanner</h3>
            <p class="wb-card-desc">Offline ML Kit OCR for balances, pH meters, and specs with replicate statistics and PChem handoff.</p>
            <div class="wb-card-foot">
              <span>Offline ML Kit OCR</span>
              <span class="wb-card-foot-cta">Open →</span>
            </div>
          </button>
        </div>
      </div>
    `;
  }

  function renderProtocolTab() {
    const openTodosCount = activeTodos().filter(t => !t.completed).length;
    const habitsCount = activeHabits().length;
    const segBar = `
      <div class="stoich-seg-bar" role="tablist" aria-label="Protocol sections">
        <button type="button" class="stoich-seg-btn ${protocolSubTab === "habits" ? "active" : ""}" data-action="set-protocol-subtab" data-subtab="habits">
          <span>Habits</span>
          <span class="stoich-seg-count">${habitsCount}</span>
        </button>
        <button type="button" class="stoich-seg-btn ${protocolSubTab === "tasks" ? "active" : ""}" data-action="set-protocol-subtab" data-subtab="tasks">
          <span>Tasks</span>
          <span class="stoich-seg-count">${openTodosCount}</span>
        </button>
        <button type="button" class="stoich-seg-btn ${protocolSubTab === "timers" ? "active" : ""}" data-action="set-protocol-subtab" data-subtab="timers">
          <span>Timers</span>
        </button>
      </div>
    `;
    let body = "";
    if (protocolSubTab === "tasks") body = renderTodosTab();
    else if (protocolSubTab === "timers") body = renderRoutinesTab();
    else body = renderTodayTab();
    return segBar + body;
  }

  function formatLabReadingsCsvLocal(readings) {
    const cell = v => {
      const s = String(v ?? "");
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const head = "timestamp_iso,session_tag,sample_label,instrument_type,value,unit,wavelength_nm,temp_c,source,note";
    const rows = readings
      .slice()
      .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
      .map(r => [
        new Date(r.timestamp || 0).toISOString(),
        r.sessionTag || "General",
        r.sampleLabel || "",
        r.instrumentType || "balance",
        r.value,
        r.unit || "",
        r.wavelengthNm ?? "",
        r.tempC ?? "",
        r.source || "manual",
        r.note || ""
      ].map(cell).join(","));
    return [head, ...rows].join("\n");
  }

  function formatLabReadingsMdLocal(readings, title = "Lab Readings") {
    const sorted = readings.slice().sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
    const safe = s => String(s || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
    const lines = [
      `### ${title}`,
      "",
      "| Time | Session | Sample | Instrument | Value | Source | Note |",
      "|---|---|---|---|---:|---|---|"
    ];
    for (const r of sorted) {
      const t = new Date(r.timestamp || 0).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      lines.push(`| ${t} | ${safe(r.sessionTag || "General")} | ${safe(r.sampleLabel || "—")} | ${safe(r.instrumentType)} | **${r.value} ${safe(r.unit)}** | ${safe(r.source)} | ${safe(r.note || "—")} |`);
    }
    return lines.join("\n");
  }

  function renderLabReadingsTab() {
    const readings = (ensureModulesContainer().lab?.readings || [])
      .filter(r => !r.deletedAt)
      .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

    if (readings.length === 0) {
      return `
        <section class="readings-empty">
          <h3 style="margin:0 0 6px;color:var(--text);font-size:16px">No lab readings logged yet</h3>
          <p style="margin:0 0 14px;font-size:13px">Capture digital balance, pH meter, or spectrophotometer values from the Lab Reading Scanner to view replicate stats and export CSV/Markdown tables.</p>
          <button type="button" class="btn-gold btn-sm" data-action="open-wb-module" data-module="lab-scan">Open Lab Scanner →</button>
        </section>
      `;
    }

    const grouped = new Map();
    for (const r of readings) {
      const tag = (r.sessionTag || "").trim() || "General";
      if (!grouped.has(tag)) grouped.set(tag, []);
      grouped.get(tag).push(r);
    }

    const fmtS = n => Number(n.toPrecision(4)).toString();
    const groupsHtml = Array.from(grouped.entries()).map(([tag, list]) => {
      const byUnit = new Map();
      for (const r of list) {
        const u = r.unit || "";
        if (!byUnit.has(u)) byUnit.set(u, []);
        byUnit.get(u).push(Number(r.value) || 0);
      }
      const statBadges = Array.from(byUnit.entries()).map(([u, vals]) => {
        const n = vals.length;
        const mean = vals.reduce((a, b) => a + b, 0) / n;
        if (n >= 2) {
          const sd = Math.sqrt(vals.reduce((s, x) => s + (x - mean) * (x - mean), 0) / (n - 1));
          const rsd = Math.abs(mean) > 1e-12 ? ` · ${((sd / Math.abs(mean)) * 100).toFixed(2)}% RSD` : "";
          return `<span class="wb-badge wb-badge--live">n=${n} · ${fmtS(mean)} ± ${fmtS(sd)} ${esc(u)}${rsd}</span>`;
        }
        return `<span class="wb-badge">n=1 · ${fmtS(mean)} ${esc(u)}</span>`;
      }).join(" ");

      return `
        <section class="card" style="padding:14px;display:grid;gap:10px">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px">
            <strong style="font-size:14px">${esc(tag)}</strong>
            <div style="display:flex;flex-wrap:wrap;gap:6px">${statBadges}</div>
          </div>
          <div class="readings-list">
            ${list.map(r => `
              <div class="reading-row" style="flex-wrap:wrap">
                <div style="min-width:0;flex:1">
                  <div class="reading-val">${esc(r.value)} ${esc(r.unit)}</div>
                  <div class="reading-meta">${esc(r.sampleLabel || r.instrumentType)}${r.wavelengthNm != null ? ` · ${r.wavelengthNm} nm` : ""}${r.tempC != null ? ` · ${r.tempC} °C` : ""} · ${new Date(r.timestamp).toLocaleString()}</div>
                  ${renderScanThumbRow("reading", r.id)}
                </div>
                <div style="display:flex;align-items:center;gap:6px">
                  <button type="button" class="btn-ghost btn-sm" data-action="log-send-pchem" data-id="${esc(r.id)}">PChem →</button>
                  <button type="button" class="btn-ghost btn-sm" data-action="log-del-reading" data-id="${esc(r.id)}" aria-label="Delete reading">×</button>
                </div>
              </div>
            `).join("")}
          </div>
        </section>
      `;
    }).join("");

    return `
      <div class="readings-wrap">
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="btn-gold btn-sm" data-action="open-wb-module" data-module="lab-scan">+ Scan or log reading</button>
          <button type="button" class="btn-ghost btn-sm" data-action="log-insert-md">Insert into today's note</button>
          <button type="button" class="btn-ghost btn-sm" data-action="log-copy-md">Copy Markdown</button>
          <button type="button" class="btn-ghost btn-sm" data-action="log-export-csv">Export CSV</button>
        </div>
        ${groupsHtml}
      </div>
    `;
  }

  function renderDossierTab() {
    const exps = (state.experiments || [])
      .filter(e => !e.deletedAt)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    const activeExp = getActiveExperiment();
    const mods = ensureModulesContainer();

    if (exps.length === 0) {
      return `
        <section class="readings-empty">
          <h3 style="margin:0 0 6px;color:var(--text);font-size:16px">No experiment runs yet</h3>
          <p style="margin:0 0 14px;font-size:13px">Create a run to automatically link scanned readings, PChem calculations, Protocol tasks, and Lab Notes into one exportable report.</p>
          <button type="button" class="btn-gold btn-sm" data-action="open-new-run">+ Create experiment run</button>
        </section>
      `;
    }

    const cards = exps.map(exp => {
      const readings = (mods.lab?.readings || []).filter(r => !r.deletedAt && (r.experimentId === exp.id || r.sessionTag === exp.title));
      const calcs = (mods.pchem?.pinnedCalcs || []).filter(c => !c.deletedAt && c.experimentId === exp.id);
      const isCurrent = activeExp?.id === exp.id;
      return `
        <section class="card" style="padding:14px;display:grid;gap:10px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <div>
              <strong style="font-size:14px;color:var(--text)">${esc(exp.title)}</strong>
              ${exp.objective ? `<div style="font-size:12px;color:var(--text-sec);margin-top:2px">${esc(exp.objective)}</div>` : ""}
            </div>
            <span class="wb-badge ${isCurrent ? "wb-badge--live" : ""}">${isCurrent ? "Active" : exp.status}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;font-size:11.5px;color:var(--text-sec)">
            <span class="wb-badge">${readings.length} reading${readings.length === 1 ? "" : "s"}</span>
            <span class="wb-badge">${calcs.length} pinned calc${calcs.length === 1 ? "" : "s"}</span>
          </div>
          ${calcs.length > 0 ? `<div style="display:grid;gap:4px">${calcs.slice(0, 5).map(c => `<div style="font-size:12px;color:var(--text-sec)">• <strong>${esc(c.title)}:</strong> ${esc(c.resultSummary)}</div>`).join("")}</div>` : ""}
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            <button type="button" class="btn-ghost btn-sm" data-action="set-active-run" data-id="${esc(exp.id)}">${isCurrent ? "Unset active" : "Set active"}</button>
            <button type="button" class="btn-gold btn-sm" data-action="export-run-md" data-id="${esc(exp.id)}">Copy Lab Report</button>
            <button type="button" class="btn-ghost btn-sm" data-action="export-run-json" data-id="${esc(exp.id)}">Share .json</button>
            <button type="button" class="btn-ghost btn-sm" data-action="export-run-html" data-id="${esc(exp.id)}">Printable Report</button>
            <button type="button" class="btn-ghost btn-sm" data-action="del-run" data-id="${esc(exp.id)}">Delete</button>
          </div>
        </section>
      `;
    }).join("");

    return `
      <div class="readings-wrap">
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn-gold btn-sm" data-action="open-new-run">+ New experiment run</button>
        </div>
        ${cards}
      </div>
    `;
  }

  function renderLogTab() {
    const readingCount = (ensureModulesContainer().lab?.readings || []).filter(r => !r.deletedAt).length;
    const expCount = (state.experiments || []).filter(e => !e.deletedAt).length;
    const segBar = `
      <div class="stoich-seg-bar" role="tablist" aria-label="Log sections">
        <button type="button" class="stoich-seg-btn ${logSubTab === "notes" ? "active" : ""}" data-action="set-log-subtab" data-subtab="notes">
          <span>Notes</span>
        </button>
        <button type="button" class="stoich-seg-btn ${logSubTab === "readings" ? "active" : ""}" data-action="set-log-subtab" data-subtab="readings">
          <span>Readings</span>
          <span class="stoich-seg-count">${readingCount}</span>
        </button>
        <button type="button" class="stoich-seg-btn ${logSubTab === "dossier" ? "active" : ""}" data-action="set-log-subtab" data-subtab="dossier">
          <span>Runs</span>
          <span class="stoich-seg-count">${expCount}</span>
        </button>
        <button type="button" class="stoich-seg-btn ${logSubTab === "score" ? "active" : ""}" data-action="set-log-subtab" data-subtab="score">
          <span>Score</span>
        </button>
      </div>
    `;
    let body = "";
    if (logSubTab === "readings") body = renderLabReadingsTab();
    else if (logSubTab === "dossier") body = renderDossierTab();
    else if (logSubTab === "score") body = renderScoreTab();
    else body = renderJournalTab();
    return segBar + body;
  }

  function render() {
    pendingSyncRender = false;
    updateHeader();
    const root = document.getElementById("main-content");
    const wbHost = document.getElementById("workbench-module-host");

    if (currentTab === "workbench" && workbenchModule) {
      if (root) root.classList.add("hidden");
      if (wbHost) wbHost.classList.remove("hidden");
      activateWorkbenchModule(workbenchModule);
      return;
    }

    if (wbHost) wbHost.classList.add("hidden");
    if (root) root.classList.remove("hidden");

    if (currentTab === "workbench") {
      root.innerHTML = renderWorkbenchTab();
    } else if (currentTab === "protocol") {
      if (protocolSubTab === "tasks" && root.querySelector("#todo-add-form") && root.querySelector("#todo-list-container")) {
        renderTodosList();
        return;
      }
      root.innerHTML = renderProtocolTab();
    } else if (currentTab === "log") {
      root.innerHTML = renderLogTab();
    }
    bindViewEvents();
  }

  function renderQuickStartCard(doneHabitsToday, journalWritten) {
    if (state.settings.quickStartDismissed) return "";
    const pomoState = window.ColdStartPomodoro?.getState?.();
    const steps = [
      {
        id: "name",
        label: "Set your display name",
        done: Boolean(state.settings.name && state.settings.name.trim() && state.settings.name.trim() !== "Friend"),
        cta: "Set",
        action: "qs-open-guide"
      },
      {
        id: "habit",
        label: "Check in one habit",
        done: doneHabitsToday > 0,
        cta: "Check in",
        action: "qs-focus-habits"
      },
      {
        id: "pomodoro",
        label: "Start a focus session or reminder",
        done: activeReminders().length > 0 || (pomoState?.completedToday || 0) > 0,
        cta: "Open",
        action: "qs-open-pomodoro"
      },
      {
        id: "journal",
        label: "Write a lab note",
        done: journalWritten,
        cta: "Write",
        action: "go-tab",
        tab: "journal"
      }
    ];
    const completed = steps.filter(s => s.done).length;
    const scaleX = (completed / steps.length).toFixed(3);

    return `
      <section class="card qs-card" id="quick-start-card" aria-label="Getting started checklist">
        <div class="qs-head">
          <div class="qs-title-row">
            <h3 class="qs-title">Getting started</h3>
            <span class="mono-meta">${completed}/${steps.length}</span>
          </div>
          <div class="qs-head-actions">
            <button type="button" class="btn-ghost btn-sm" data-action="qs-open-guide">Guide</button>
            <button type="button" class="icon-btn icon-btn--sm" data-action="qs-dismiss" aria-label="Dismiss getting started">${iconSvg("x")}</button>
          </div>
        </div>
        <div class="qs-progress-track">
          <div class="qs-progress-fill" style="transform:scaleX(${scaleX})"></div>
        </div>
        <div class="qs-list">
          ${steps.map(s => `
            <button type="button" class="qs-step-btn ${s.done ? "done" : ""}" data-action="${s.action}" ${s.tab ? `data-tab="${s.tab}"` : ""}>
              <span class="qs-step-left">
                <span class="qs-check">${s.done ? iconSvg("check") : ""}</span>
                <span class="qs-step-label">${esc(s.label)}</span>
              </span>
              <span class="qs-step-arrow">
                ${s.done ? `<span class="qs-step-done">Done</span>` : `<span>${s.cta}</span>${iconSvg("chevronRight")}`}
              </span>
            </button>
          `).join("")}
        </div>
      </section>
    `;
  }

  /* -------------------- TAB 1: HABITS & DAILY CHECK-INS -------------------- */
  function renderTodayTab() {
    const today = dateKey();
    const todayDate = parseDateKey(today);
    const weekday = todayDate.toLocaleDateString(undefined, { weekday: "long" });
    const monthDay = todayDate.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const summary = momentumSummary();
    const days7 = lastNDays(7, today);
    const habits = activeHabits();
    const doneHabitsToday = habits.filter(h => isHabitDoneOn(h, today)).length;
    const habitsPct = habits.length > 0 ? Math.round((doneHabitsToday / habits.length) * 100) : 0;
    const allOpenTodos = activeTodos().filter(t => !t.completed);
    const openTodos = allOpenTodos.length;
    const dueTodayTodos = allOpenTodos.filter(t => {
      if (t.dueDate && Number.isFinite(Date.parse(t.dueDate))) {
        return dateKey(new Date(Date.parse(t.dueDate))) <= today;
      }
      return Boolean(t.due && t.due <= today);
    }).length;
    const todayJournal = state.journal[today];
    const journalWritten = hasJournalContent(todayJournal);
    const moodObj = MOODS.find(m => m.id === todayJournal?.mood);

    const delta = summary.todayScore - summary.avg7;
    const deltaHtml = delta > 0
      ? `<span class="delta-pos">+${delta}</span> vs 7-day avg`
      : delta < 0
        ? `<span class="delta-neg">${delta}</span> vs 7-day avg`
        : `Matches 7-day avg`;

    const barsHtml = summary.scores7.map(d => {
      const scaleY = Math.max(0.05, d.score / 100).toFixed(3);
      return `
        <div class="cadence-col ${d.key === today ? "is-today" : ""}">
          <div class="cadence-bar-track">
            <div class="cadence-bar-fill" style="transform:scaleY(${scaleY})"></div>
          </div>
          <span class="cadence-lbl">${shortDay(d.key)}</span>
        </div>`;
    }).join("");

    const habitsHtml = habits.length === 0
      ? `<div class="empty-state">
           <div class="empty-state-icon">${iconSvg("dial")}</div>
           <p>No habits yet — add a daily check-in to begin</p>
           <button type="button" class="btn-gold" data-action="add-habit">${iconSvg("plus")}<span>Add habit</span></button>
         </div>`
      : `<div class="habit-list">${habits.map(h => {
          const streak = habitStreak(h);
          const doneToday = isHabitDoneOn(h, today);
          const todayVal = habitValueOn(h, today);
          const sub = h.type === "measurable"
            ? `${todayVal} / ${h.target} ${esc(h.unit || "")} today`
            : (doneToday ? "Done today" : "Not checked in");

          const cells = days7.map(k => {
            const val = habitValueOn(h, k);
            const done = isHabitDoneOn(h, k);
            const partial = !done && h.type === "measurable" && val > 0;
            const inner = done
              ? iconSvg("check")
              : (partial ? (val >= 100 ? "99+" : String(val)) : "");
            return `
              <div class="day-cell ${k === today ? "is-today" : ""}">
                <span class="day-lbl">${shortDay(k)}</span>
                <button type="button" class="day-box ${done ? "checked" : partial ? "partial" : ""}"
                  data-action="toggle-checkin" data-id="${esc(h.id)}" data-day="${k}"
                  aria-label="${esc(h.name)} on ${k}">
                  ${inner}
                </button>
              </div>`;
          }).join("");

          return `
            <article class="habit-card ${doneToday ? "done-today" : ""}" style="--h-accent:${esc(h.color || "#f5b942")}">
              <div class="habit-info">
                <span class="habit-dot-box" aria-hidden="true"><span class="habit-dot"></span></span>
                <div class="habit-title-wrap">
                  <div class="habit-name">${esc(h.name)}</div>
                  <div class="habit-meta">${sub}</div>
                </div>
              </div>
              <div class="habit-days">${cells}</div>
              <div class="habit-right">
                <span class="streak-badge ${streak > 0 ? "hot" : ""}">${streak}d</span>
                <button type="button" class="icon-btn icon-btn--sm"
                  data-action="edit-habit" data-id="${esc(h.id)}" aria-label="Edit habit">${iconSvg("moreHorizontal")}</button>
              </div>
            </article>`;
        }).join("")}</div>`;

    return `
      <div class="today-wrap">
        <div class="today-header">
          <h2 class="today-heading"><span>${esc(weekday)}</span> <span class="today-heading-muted">${esc(monthDay)}</span></h2>
          <button type="button" class="btn-gold btn-sm" data-action="add-habit">${iconSvg("plus")}<span>Add habit</span></button>
        </div>

        <section class="today-stats" aria-label="Daily summary">
          <div class="today-stat">
            <span class="today-stat-icon is-habits">${iconSvg("habitsSolid")}</span>
            <div class="today-stat-label">Habits today</div>
            <div class="today-stat-val">${doneHabitsToday}/${habits.length}</div>
            <div class="today-stat-sub">${habits.length > 0 ? `${habitsPct}% complete` : "No habits yet"}</div>
          </div>
          <div class="today-stat">
            <span class="today-stat-icon is-habits">${iconSvg("flameSolid")}</span>
            <div class="today-stat-label">Best streak</div>
            <div class="today-stat-val">${summary.bestStreak}d</div>
            <div class="today-stat-sub">${summary.bestStreak > 0 ? "Active run" : "Start a streak"}</div>
          </div>
          <button type="button" class="today-stat today-stat--btn" data-action="go-tab" data-tab="todos">
            <span class="today-stat-icon is-todos">${iconSvg("todosSolid")}</span>
            <div class="today-stat-label">Open to-dos</div>
            <div class="today-stat-val">${openTodos}</div>
            <div class="today-stat-sub">${dueTodayTodos > 0 ? `${dueTodayTodos} due today` : openTodos > 0 ? "In queue" : "All clear"}</div>
          </button>
        </section>

        <section class="today-overview" aria-label="Momentum and context">
          <div class="card momentum-card">
            <div class="momentum-head">
              <div>
                <h3 class="section-title">Momentum</h3>
                <div class="momentum-delta">${deltaHtml}</div>
              </div>
              <button type="button" class="momentum-link" data-action="go-tab" data-tab="score">
                <span>Score</span>
                ${iconSvg("chevronRight")}
              </button>
            </div>
            <div class="momentum-body">
              <button type="button" class="ring-wrap ring-wrap--btn" data-action="go-tab" data-tab="score" aria-label="View momentum breakdown">
                ${ringSvg(summary.momentum, 112, 7)}
                <div class="ring-value">
                  <span class="ring-number">${summary.momentum}</span>
                  <span class="ring-label">score</span>
                </div>
              </button>
              <div class="cadence-chart" aria-label="7-day momentum cadence">
                <div class="cadence-y-axis" aria-hidden="true">
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>
                <div class="cadence-plot">
                  <div class="cadence-gridlines" aria-hidden="true">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div class="cadence-bars">${barsHtml}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="today-side-col">
            <button type="button" class="card journal-banner" data-action="go-tab" data-tab="journal">
              <div class="journal-banner-head">
                <span class="journal-banner-title">
                  ${journalWritten ? iconSvg("bookOpen") : iconSvg("penLine")}
                  <span>Lab note</span>
                </span>
                <span class="mono-meta">${journalWritten ? (moodObj ? esc(moodObj.label) : "Logged") : "Not logged"}</span>
              </div>
              <div class="journal-banner-sub">${journalWritten
                ? esc(todayJournal.win || todayJournal.note || todayJournal.grateful || "Tap to open today's note")
                : "Record today's session observations and protocol notes"}</div>
              <div class="journal-banner-foot">
                <span>${journalWritten ? "Open" : "Write"}</span>
                ${iconSvg("chevronRight")}
              </div>
            </button>

            ${renderQuickStartCard(doneHabitsToday, journalWritten)}
          </div>
        </section>

        <section aria-labelledby="today-habits-title">
          <div class="section-head" id="today-habits-head">
            <h3 class="section-title" id="today-habits-title">Daily habits</h3>
            <span class="section-meta mono-meta">${doneHabitsToday} of ${habits.length} done today</span>
          </div>
          ${habitsHtml}
        </section>
      </div>
    `;
  }

  /* -------------------- TAB 2: TO-DOS -------------------- */
  function formatTodoMeta(t, today, nowMs) {
    const hasIso = Boolean(t.dueDate && Number.isFinite(Date.parse(t.dueDate)));
    if (hasIso) {
      const dt = new Date(Date.parse(t.dueDate));
      const overdue = !t.completed && (t.hasReminder ? dt.getTime() < nowMs : dateKey(dt) < today);
      const label = formatTodoSchedule(dt, Boolean(t.hasReminder));
      return {
        text: label,
        overdue,
        isReminder: Boolean(t.hasReminder)
      };
    }
    if (t.due) {
      const overdue = !t.completed && t.due < today;
      return {
        text: formatPrettyDate(t.due),
        overdue,
        isReminder: false
      };
    }
    return null;
  }

  function renderTodosListHtml() {
    const today = dateKey();
    const nowMs = Date.now();
    const todos = activeTodos();
    const open = todos
      .filter(t => !t.completed)
      .sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || b.createdAt - a.createdAt);
    const done = todos
      .filter(t => t.completed)
      .sort((a, b) => (b.completedAt || b.createdAt) - (a.completedAt || a.createdAt));

    const renderItem = t => {
      const meta = formatTodoMeta(t, today, nowMs);
      const tagsHtml = Array.isArray(t.tags) && t.tags.length > 0
        ? `<div class="todo-tags">${t.tags
            .map(tag => `<span class="todo-tag ${tag.startsWith("!") ? "todo-tag--priority" : ""}">${esc(tag)}</span>`)
            .join("")}</div>`
        : "";
      const dueHtml = meta
        ? `<div class="todo-due ${meta.overdue ? "overdue" : ""} ${meta.isReminder ? "has-reminder" : ""}">
            ${meta.isReminder ? `<span class="todo-bell-icon" aria-hidden="true">${iconSvg("bellSolid")}</span>` : ""}
            <span>${meta.overdue ? "Overdue · " : meta.isReminder ? "" : "Due · "}${esc(meta.text)}</span>
          </div>`
        : "";

      return `
        <div class="todo-item ${t.completed ? "completed" : ""}" data-todo-id="${esc(t.id)}">
          <button type="button" class="todo-check" data-action="toggle-todo" data-id="${esc(t.id)}" aria-label="Toggle to-do">${t.completed ? iconSvg("check") : ""}</button>
          <div class="todo-body" data-action="edit-todo" data-id="${esc(t.id)}" role="button" tabindex="0">
            <div class="todo-text">${esc(t.text)}</div>
            ${dueHtml || tagsHtml ? `<div class="todo-meta-row">${dueHtml}${tagsHtml}</div>` : ""}
          </div>
          <button type="button" class="star-btn ${t.starred ? "starred" : ""}" data-action="star-todo" data-id="${esc(t.id)}" aria-label="Star to-do">
            ${t.starred ? iconSvg("starSolid") : iconSvg("starOutline")}
          </button>
          <button type="button" class="star-btn todo-delete-btn" data-action="delete-todo" data-id="${esc(t.id)}" aria-label="Delete to-do">${iconSvg("x")}</button>
        </div>`;
    };

    return `
      <div class="section-head">
        <h3 class="section-title">Open (${open.length})</h3>
      </div>
      ${open.length === 0
        ? `<div class="empty-state"><div class="empty-state-icon is-habits">${iconSvg("habitsSolid")}</div><p>All clear — nothing left in your queue</p></div>`
        : open.map(renderItem).join("")}

      ${done.length > 0 ? `
        <div class="section-head todo-completed-head">
          <button type="button" class="btn-ghost btn-sm" data-action="toggle-done-todos">
            ${showCompletedTodos ? iconSvg("chevronDown") : iconSvg("chevronRightSm")}
            <span>Completed (${done.length})</span>
          </button>
          <button type="button" class="btn-danger btn-sm" data-action="clear-done-todos">Clear</button>
        </div>
        ${showCompletedTodos ? done.map(renderItem).join("") : ""}
      ` : ""}
    `;
  }

  function renderTodosList() {
    const container = document.getElementById("todo-list-container");
    if (!container) return false;
    container.innerHTML = renderTodosListHtml();
    bindTodoListEvents(container);
    return true;
  }

  function getSmartScheduleKey(parsed) {
    if (!parsed || !parsed.dueDate) return "";
    return `${parsed.dueDate.getTime()}|${parsed.hasExplicitTime ? "1" : "0"}`;
  }

  function renderSmartPreviewHtml(parsed, ignoreSchedule) {
    if (!parsed) return "";
    const hasSchedule = Boolean(parsed.dueDate && !ignoreSchedule);
    const hasTags = Array.isArray(parsed.tags) && parsed.tags.length > 0;
    if (!hasSchedule && !hasTags) return "";

    const displayTitle = parsed.cleanTitle || parsed.rawInput.trim();
    const scheduleLabel = hasSchedule ? formatTodoSchedule(parsed.dueDate, parsed.hasExplicitTime) : "";
    const tagsHtml = hasTags
      ? parsed.tags
          .map(tag => `<span class="smart-preview-tag ${tag.startsWith("!") ? "is-priority" : ""}">${esc(tag)}</span>`)
          .join("")
      : "";

    return `
      <div class="smart-preview-main">
        <div class="smart-preview-title-row">
          <span class="smart-preview-label">Task</span>
          <span class="smart-preview-title">${esc(displayTitle || "Untitled task")}</span>
        </div>
        <div class="smart-preview-chips">
          ${hasSchedule ? `
            <span class="smart-preview-pill ${parsed.hasExplicitTime ? "is-reminder" : ""}">
              <span aria-hidden="true">${parsed.hasExplicitTime ? iconSvg("bellSolid") : iconSvg("calendarSolid")}</span>
              <span>${esc(scheduleLabel)}</span>
            </span>
          ` : ""}
          ${tagsHtml}
        </div>
      </div>
      ${hasSchedule ? `
        <button type="button" class="smart-preview-clear" data-action="clear-smart-reminder" title="Clear detected reminder" aria-label="Clear detected reminder">
          <span>Clear</span>
          ${iconSvg("x")}
        </button>
      ` : ""}
    `;
  }

  function renderTodosTab() {
    const initialParsed = parseSmartTaskSafe(todoDraft.text);
    const scheduleKey = getSmartScheduleKey(initialParsed);
    const ignoreSchedule = Boolean(todoDraft.ignoreParsedSchedule && scheduleKey && scheduleKey === todoDraft.ignoredScheduleKey);
    const activeTokens = ignoreSchedule
      ? initialParsed.tokens.filter(tok => tok.type === "tag" || tok.type === "priority")
      : initialParsed.tokens;
    const backdropHtml = renderHighlightedInputHtml(todoDraft.text, activeTokens);
    const previewHtml = renderSmartPreviewHtml(initialParsed, ignoreSchedule);

    return `
      <div class="tab-wrap">
        <form id="todo-add-form" class="card todo-add-card">
          <div class="todo-add-bar">
            <div class="smart-input-wrap">
              <div id="todo-input-backdrop" class="smart-input-backdrop" aria-hidden="true">${backdropHtml}</div>
              <input
                id="todo-input"
                name="todo-text"
                class="smart-input-field"
                type="text"
                aria-label="New task"
                placeholder="Add task… e.g. class 8pm #chem"
                autocomplete="off"
                autocorrect="off"
                spellcheck="false"
                value="${esc(todoDraft.text)}"
              />
            </div>
            <button type="submit" class="btn-gold">Add</button>
          </div>
          <div id="smart-preview-bar" class="smart-preview-bar ${previewHtml ? "" : "hidden"}" aria-live="polite">
            ${previewHtml}
          </div>
          <div class="todo-options-row">
            <input id="todo-due-input" name="todo-due" class="input todo-due-input" type="date" aria-label="Task due date" value="${esc(todoDraft.due)}" />
            <button type="button" id="todo-star-toggle" class="btn-ghost btn-sm ${todoDraft.starred ? "is-starred" : ""}" data-starred="${todoDraft.starred ? "1" : "0"}">${todoDraft.starred ? iconSvg("starSolid") : iconSvg("starOutline")}<span>Priority</span></button>
          </div>
        </form>

        <div id="todo-list-container">
          ${renderTodosListHtml()}
        </div>
      </div>
    `;
  }

  /* -------------------- TAB 3: TIMED ROUTINES -------------------- */
  function formatDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    if (m === 0) return `${r}s`;
    if (r === 0) return `${m}m`;
    return `${m}m ${r}s`;
  }

  function formatClock(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function renderRoutinesTab() {
    const switcherHtml = `
      <div class="timers-segmented" role="tablist" aria-label="Timer views">
        <button type="button" class="timers-seg-btn ${routinesSubTab === "pomodoro" ? "active" : ""}" data-action="set-routines-subtab" data-subtab="pomodoro">
          ${iconSvg("timerSolid")}
          <span>Pomodoro</span>
        </button>
        <button type="button" class="timers-seg-btn ${routinesSubTab === "routines" ? "active" : ""}" data-action="set-routines-subtab" data-subtab="routines">
          ${iconSvg("routinesSolid")}
          <span>Routines</span>
        </button>
      </div>
    `;

    if (routinesSubTab === "pomodoro" && window.ColdStartPomodoro) {
      const benchPresets = `
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px" aria-label="Quick bench timers">
          <button type="button" class="btn-ghost btn-sm" data-action="bench-timer" data-min="5" data-label="Reflux check">5m Reflux</button>
          <button type="button" class="btn-ghost btn-sm" data-action="bench-timer" data-min="15" data-label="Incubation">15m Incubate</button>
          <button type="button" class="btn-ghost btn-sm" data-action="bench-timer" data-min="30" data-label="Reaction hold">30m Hold</button>
          <button type="button" class="btn-ghost btn-sm" data-action="bench-timer" data-min="60" data-label="Cooling / Extraction">60m Cool</button>
        </div>
      `;
      return `<div class="tab-wrap">${switcherHtml}${benchPresets}${window.ColdStartPomodoro.renderView()}</div>`;
    }

    const today = dateKey();
    const routines = activeRoutines();
    const listHtml = routines.length === 0
      ? `<div class="empty-state">
           <div class="empty-state-icon is-timer">${iconSvg("timerSolid")}</div>
           <p>Build a timed morning, focus, or wind-down routine</p>
           <button class="btn-gold" data-action="add-routine">${iconSvg("plus")}<span>Create routine</span></button>
         </div>`
      : routines.map(r => {
          const totalSec = r.steps.reduce((a, s) => a + (Number(s.seconds) || 0), 0);
          const doneToday = Boolean(r.completions?.[today]);
          const streak = routineStreak(r);
          return `
            <article class="routine-card" style="--r-accent:${esc(r.color || "#6EC1FF")}">
              <div class="routine-head">
                <div class="habit-info">
                  <span class="habit-dot-box" aria-hidden="true"><span class="habit-dot" style="background:${esc(r.color || "#6EC1FF")}"></span></span>
                  <div class="habit-title-wrap">
                    <div class="habit-name">${esc(r.name)}</div>
                    <div class="habit-meta">${r.steps.length} steps · ${formatDuration(totalSec)}${doneToday ? " · Done today" : ""}</div>
                  </div>
                </div>
                <span class="streak-badge streak-badge--icon ${streak > 0 ? "hot" : ""}">
                  <span class="streak-icon is-habits">${iconSvg("flameSolid")}</span>
                  <span>${streak}d</span>
                </span>
              </div>
              <div class="routine-steps-preview">
                ${r.steps.map(s => `<span class="step-chip">${esc(s.title)} · ${s.seconds > 0 ? formatDuration(s.seconds) : "Check"}</span>`).join("")}
              </div>
              <div class="routine-actions">
                <button type="button" class="btn-gold btn-sm" style="flex:1" data-action="play-routine" data-id="${esc(r.id)}">
                  ${iconSvg("playSolid")}
                  <span>${doneToday ? "Run again" : "Start routine"}</span>
                </button>
                <button type="button" class="btn-ghost btn-sm" data-action="edit-routine" data-id="${esc(r.id)}">Edit</button>
              </div>
            </article>`;
        }).join("");

    return `
      <div class="tab-wrap">
        ${switcherHtml}
        <div class="section-head">
          <div>
            <h3 class="section-title">Your routines</h3>
            <span class="section-meta">Step-by-step countdown player</span>
          </div>
          <button type="button" class="btn-gold btn-sm" data-action="add-routine">${iconSvg("plus")}<span>Routine</span></button>
        </div>
        ${listHtml}
      </div>
    `;
  }

  /* -------------------- TAB 4: DAILY MICRO-JOURNAL -------------------- */
  function renderJournalTab() {
    const today = dateKey();
    const days14 = lastNDays(14, today);
    const entry = state.journal[selectedJournalDate] || { mood: "", win: "", grateful: "", focus: "", note: "" };

    const stripHtml = days14.map(k => {
      const dt = parseDateKey(k);
      const has = hasJournalContent(state.journal[k]);
      return `
        <button type="button" class="date-pill ${k === selectedJournalDate ? "active" : ""}"
          data-action="select-journal-date" data-day="${k}">
          <span class="date-pill-dow">${shortDay(k)}</span>
          <span class="date-pill-num">${dt.getDate()}</span>
          ${has ? `<span class="date-pill-dot"></span>` : `<span style="height:7px"></span>`}
        </button>`;
    }).join("");

    const moodsHtml = MOODS.map(m => `
      <button type="button" class="mood-btn ${entry.mood === m.id ? "active" : ""}"
        data-action="set-mood" data-mood="${m.id}">
        <span class="mood-icon">${moodIconSvg(m.id)}</span>
        <span>${m.label}</span>
      </button>`).join("");

    const recentKeys = Object.keys(state.journal)
      .filter(k => hasJournalContent(state.journal[k]))
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 12);

    const words = [entry.win, entry.grateful, entry.focus, entry.note]
      .join(" ").trim().split(/\s+/).filter(Boolean).length;

    const timelineHtml = recentKeys.length === 0
      ? `<div class="empty-state"><p>Your saved daily notes will appear here</p></div>`
      : recentKeys.map(k => {
          const e = state.journal[k];
          const mood = MOODS.find(m => m.id === e.mood);
          const snippet = [e.win, e.grateful, e.note, e.focus].filter(Boolean).join(" · ");
          return `
            <button type="button" class="timeline-entry" data-action="select-journal-date" data-day="${k}">
              <div class="timeline-head">
                <span class="timeline-date">${esc(formatPrettyDate(k))}</span>
                ${mood ? `<span class="timeline-mood">${moodIconSvg(mood.id)}<span>${esc(mood.label)}</span></span>` : ""}
              </div>
              <div class="timeline-snippet">${esc(snippet || "Mood check-in")}</div>
            </button>`;
        }).join("");

    return `
      <div class="tab-wrap">
        <div class="date-strip" id="journal-date-strip">${stripHtml}</div>

        <section class="card">
          <div class="section-head journal-card-head">
            <h3 class="section-title">${esc(formatPrettyDate(selectedJournalDate))}</h3>
            <span class="streak-badge streak-badge--icon ${journalStreak() > 0 ? "hot" : ""}">
              <span class="streak-icon is-journal">${iconSvg("bookSolid")}</span>
              <span>${journalStreak()}d</span>
            </span>
          </div>

          <div class="prompt-label">Session state</div>
          <div class="mood-row">${moodsHtml}</div>

          <div class="prompt-group">
            <label class="prompt-label" for="j-win">Primary outcome or observation</label>
            <input id="j-win" class="input" type="text" data-jfield="win"
              placeholder="Key calculation, yield, or bench finding" value="${esc(entry.win || "")}" />
          </div>

          <div class="prompt-group">
            <label class="prompt-label" for="j-grateful">Protocol and adherence notes</label>
            <input id="j-grateful" class="input" type="text" data-jfield="grateful"
              placeholder="Reagents, lab habits, or adjustments" value="${esc(entry.grateful || "")}" />
          </div>

          <div class="prompt-group">
            <label class="prompt-label" for="j-focus">Next session focus</label>
            <input id="j-focus" class="input" type="text" data-jfield="focus"
              placeholder="Next experiment, deck, or problem set" value="${esc(entry.focus || "")}" />
          </div>

          <div class="prompt-group" style="margin-bottom:4px">
            <label class="prompt-label" for="j-note">Lab notes</label>
            <textarea id="j-note" class="textarea" data-jfield="note"
              placeholder="Markdown tables, reagent prep, or observations">${esc(entry.note || "")}</textarea>
            <div id="journal-action-chips" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div>
          </div>

          <div class="prompt-group" style="margin-top:8px;margin-bottom:4px">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
              <span class="prompt-label" style="margin:0">Attached photos (R2 vault)</span>
              <label class="btn-ghost btn-sm" style="cursor:pointer;font-size:11.5px">
                <span>+ Attach photo</span>
                <input type="file" accept="image/*" capture="environment" id="journal-photo-input" style="display:none" />
              </label>
            </div>
            ${renderScanThumbRow("note", selectedJournalDate)}
          </div>

          <div class="journal-status">
            <span id="journal-word-count">${words} ${words === 1 ? "word" : "words"}</span>
            <span id="journal-saved-label" class="journal-saved-label">${iconSvg("check")}<span>Saved locally</span></span>
          </div>
        </section>

        <div>
          <div class="section-head">
            <h3 class="section-title">Recent entries</h3>
            <span class="section-meta">${recentKeys.length} saved</span>
          </div>
          ${timelineHtml}
        </div>
      </div>
    `;
  }

  /* -------------------- TAB 5: MOMENTUM SCORE -------------------- */
  function renderScoreTab() {
    const today = dateKey();
    const summary = momentumSummary();
    const days14 = lastNDays(14, today);
    const series = days14.map(k => ({ key: k, score: dayScore(k) }));

    // Build SVG area chart
    const W = 320, H = 135, padX = 12, padY = 14;
    const stepX = (W - padX * 2) / (series.length - 1);
    const pts = series.map((d, i) => {
      const x = padX + i * stepX;
      const y = H - padY - (d.score / 100) * (H - padY * 2);
      return { ...d, x, y };
    });
    const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${H - padY} L${pts[0].x.toFixed(1)},${H - padY} Z`;

    const activePt = pts.find(p => p.key === selectedScoreDay) || pts[pts.length - 1];

    const habits = activeHabits();
    const breakdownHtml = habits.length === 0
      ? `<p class="section-meta">Add habits to see 14-day consistency breakdown</p>`
      : habits.map(h => {
          const hits = days14.filter(k => isHabitDoneOn(h, k)).length;
          const pct = Math.round((hits / days14.length) * 100);
          return `
            <div class="breakdown-row">
              <span class="breakdown-name">
                <span class="habit-dot" style="background:${esc(h.color || "#5CE1E6")}"></span>
                <span>${esc(h.name)}</span>
              </span>
              <div class="breakdown-track">
                <div class="breakdown-fill" style="width:${pct}%;background:${esc(h.color || "#5CE1E6")}"></div>
              </div>
              <span class="breakdown-pct">${pct}%</span>
            </div>`;
        }).join("");

    return `
      <div class="tab-wrap">
        <section class="card score-hero-card">
          <div class="ring-wrap ring-wrap--lg">
            ${ringSvg(summary.momentum, 158, 12)}
            <div class="ring-value">
              <span class="ring-number">${summary.momentum}</span>
              <span class="ring-label">Momentum</span>
            </div>
          </div>
          <p class="section-meta" style="margin:0">Blends today (${summary.todayScore}%) + 7-day consistency (${summary.avg7}%)</p>
        </section>

        <div class="stat-grid">
          <div class="stat-card">
            <span class="today-stat-icon is-score">${iconSvg("scoreSolid")}</span>
            <div class="stat-label">Today</div>
            <div class="stat-val">${summary.todayScore}%</div>
            <div class="stat-sub">Habits · Routines · Journal</div>
          </div>
          <div class="stat-card">
            <span class="today-stat-icon is-timer">${iconSvg("trendSolid")}</span>
            <div class="stat-label">7-Day Avg</div>
            <div class="stat-val">${summary.avg7}%</div>
            <div class="stat-sub">Rolling consistency</div>
          </div>
          <div class="stat-card">
            <span class="today-stat-icon is-habits">${iconSvg("flameSolid")}</span>
            <div class="stat-label">Best Streak</div>
            <div class="stat-val">${summary.bestStreak}d</div>
            <div class="stat-sub">Active habit/routine</div>
          </div>
          <div class="stat-card">
            <span class="today-stat-icon is-journal">${iconSvg("bookSolid")}</span>
            <div class="stat-label">Journal Streak</div>
            <div class="stat-val">${summary.jStreak}d</div>
            <div class="stat-sub">Consecutive days</div>
          </div>
        </div>

        <section class="card">
          <div class="section-head" style="margin:0 0 6px">
            <h3 class="section-title">14-day trend</h3>
            <span class="section-meta mono-meta" style="color:var(--accent-score)">${esc(formatPrettyDate(activePt.key))}: ${activePt.score}%</span>
          </div>
          <div class="chart-box">
            <svg viewBox="0 0 ${W} ${H}" width="100%" height="100%">
              <defs>
                <linearGradient id="goldArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#F5B942" stop-opacity="0.32"></stop>
                  <stop offset="100%" stop-color="#F5B942" stop-opacity="0.0"></stop>
                </linearGradient>
              </defs>
              <line x1="${padX}" y1="${H - padY}" x2="${W - padX}" y2="${H - padY}" stroke="rgba(255,255,255,0.06)" stroke-width="1"></line>
              <line x1="${padX}" y1="${H / 2}" x2="${W - padX}" y2="${H / 2}" stroke="rgba(255,255,255,0.04)" stroke-dasharray="3 3" stroke-width="1"></line>
              <path d="${areaPath}" fill="url(#goldArea)"></path>
              <path d="${linePath}" fill="none" stroke="#F5B942" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"></path>
              ${pts.map(p => `
                <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.key === activePt.key ? 5.5 : 3.2}"
                  fill="${p.key === activePt.key ? "#FFF2CC" : "#F5B942"}"
                  stroke="#1C1C20" stroke-width="1.5"
                  style="cursor:pointer" data-action="select-score-day" data-day="${p.key}"></circle>
              `).join("")}
            </svg>
          </div>
        </section>

        <section class="card">
          <div class="section-head" style="margin:0 0 12px">
            <h3 class="section-title">Habit consistency (14d)</h3>
          </div>
          ${breakdownHtml}
        </section>
      </div>
    `;
  }

  /* -------------------- Modals -------------------- */
  function openModal(html) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `<div class="modal-sheet">${html}</div>`;
    root.classList.remove("hidden");
  }

  function closeModal() {
    if (player && player.interval) {
      clearInterval(player.interval);
    }
    player = null;
    if (activeLightboxRevoke) {
      try { activeLightboxRevoke(); } catch (_) {}
      activeLightboxRevoke = null;
    }
    const root = document.getElementById("modal-root");
    root.classList.add("hidden");
    root.innerHTML = "";
  }

  function openHabitModal(habitId = null) {
    const existing = habitId ? state.habits.find(h => h.id === habitId && !h.deletedAt) : null;
    const h = existing || { name: "", emoji: "🔥", color: "#f5b942", type: "yes_no", target: 1, unit: "" };

    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">${existing ? "Edit Habit" : "New Habit"}</h3>
        <button type="button" class="icon-btn" data-action="close-modal">✕</button>
      </div>
      <form id="habit-form">
        <div class="field">
          <label for="hf-name">Habit Name</label>
          <input id="hf-name" name="habit-name" class="input" type="text" required maxlength="40" placeholder="e.g. Read 20 pages" value="${esc(h.name)}" />
        </div>
        <div class="field">
          <div class="prompt-label">Icon</div>
          <div class="emoji-row">
            ${EMOJIS.map(em => `<button type="button" class="emoji-chip ${h.emoji === em ? "active" : ""}" data-pick-emoji="${em}">${em}</button>`).join("")}
          </div>
          <input id="hf-emoji" type="hidden" value="${esc(h.emoji)}" />
        </div>
        <div class="field">
          <div class="prompt-label">Accent Color</div>
          <div class="swatch-row">
            ${COLORS.map(col => `<button type="button" class="swatch ${h.color === col ? "active" : ""}" style="background:${col}" data-pick-color="${col}"></button>`).join("")}
          </div>
          <input id="hf-color" type="hidden" value="${esc(h.color)}" />
        </div>
        <div class="field">
          <label for="hf-type">Tracking Type</label>
          <select id="hf-type" name="habit-type" class="input">
            <option value="yes_no" ${h.type === "yes_no" ? "selected" : ""}>Yes / No Check-in</option>
            <option value="measurable" ${h.type === "measurable" ? "selected" : ""}>Measurable Target (e.g. min, pages)</option>
          </select>
        </div>
        <div id="hf-measure-fields" class="field-row ${h.type === "measurable" ? "" : "hidden"}" style="${h.type === "measurable" ? "" : "display:none"}">
          <div class="field">
            <label for="hf-target">Daily Target</label>
            <input id="hf-target" name="habit-target" class="input" type="number" min="1" step="any" value="${esc(h.target || 10)}" />
          </div>
          <div class="field">
            <label for="hf-unit">Unit</label>
            <input id="hf-unit" name="habit-unit" class="input" type="text" maxlength="16" placeholder="min, pages, L" value="${esc(h.unit || "")}" />
          </div>
        </div>
        <div class="modal-footer">
          ${existing ? `<button type="button" class="btn-danger" style="margin-right:auto" id="hf-delete">Delete</button>` : ""}
          <button type="button" class="btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn-gold">Save</button>
        </div>
      </form>
    `);

    const sheet = document.querySelector(".modal-sheet");
    sheet.querySelectorAll("[data-pick-emoji]").forEach(btn => {
      btn.addEventListener("click", () => {
        sheet.querySelectorAll("[data-pick-emoji]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        sheet.querySelector("#hf-emoji").value = btn.dataset.pickEmoji;
      });
    });
    sheet.querySelectorAll("[data-pick-color]").forEach(btn => {
      btn.addEventListener("click", () => {
        sheet.querySelectorAll("[data-pick-color]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        sheet.querySelector("#hf-color").value = btn.dataset.pickColor;
      });
    });
    const typeSel = sheet.querySelector("#hf-type");
    typeSel.addEventListener("change", () => {
      sheet.querySelector("#hf-measure-fields").style.display = typeSel.value === "measurable" ? "grid" : "none";
    });
    if (existing) {
      sheet.querySelector("#hf-delete").addEventListener("click", () => {
        const now = Date.now();
        existing.deletedAt = now;
        existing.updatedAt = now;
        saveState();
        closeModal();
        render();
        showToast("Habit deleted");
      });
    }
    sheet.querySelector("#habit-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = sheet.querySelector("#hf-name").value.trim();
      if (!name) return;
      const type = typeSel.value;
      const target = type === "measurable" ? Math.max(1, Number(sheet.querySelector("#hf-target").value) || 1) : 1;
      const unit = type === "measurable" ? sheet.querySelector("#hf-unit").value.trim() : "";
      const emoji = sheet.querySelector("#hf-emoji").value || "🔥";
      const color = sanitizeHexColor(sheet.querySelector("#hf-color").value, "#f5b942");
      const now = Date.now();
      if (existing) {
        Object.assign(existing, { name, emoji, color, type, target, unit, updatedAt: now });
      } else {
        state.habits.push({ id: uid("hab"), name, emoji, color, type, target, unit, checkins: {}, updatedAt: now, deletedAt: null });
      }
      saveState();
      closeModal();
      render();
      showToast(existing ? "Habit updated" : "Habit created");
    });
  }

  function openMeasureModal(habit, day) {
    const cur = habitValueOn(habit, day);
    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">${esc(habit.emoji)} ${esc(habit.name)}</h3>
        <button type="button" class="icon-btn" data-action="close-modal">✕</button>
      </div>
      <p class="section-meta" style="margin:0 0 12px">${esc(formatPrettyDate(day))} · Goal: ${habit.target} ${esc(habit.unit)}</p>
      <form id="measure-form">
        <div class="field">
          <label for="mf-val">Value (${esc(habit.unit || "units")})</label>
          <input id="mf-val" name="measure-value" class="input" type="number" min="0" step="any" value="${cur}" autofocus />
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
          <button type="button" class="btn-ghost btn-sm" data-quick-add="1">+1</button>
          <button type="button" class="btn-ghost btn-sm" data-quick-add="5">+5</button>
          <button type="button" class="btn-ghost btn-sm" data-quick-add="${habit.target}">Hit Goal (${habit.target})</button>
          <button type="button" class="btn-danger btn-sm" data-quick-set="0">Clear</button>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn-gold">Save</button>
        </div>
      </form>
    `);
    const sheet = document.querySelector(".modal-sheet");
    const inp = sheet.querySelector("#mf-val");
    sheet.querySelectorAll("[data-quick-add]").forEach(btn => {
      btn.addEventListener("click", () => {
        const inc = Number(btn.dataset.quickAdd);
        if (inc === Number(habit.target)) inp.value = String(habit.target);
        else inp.value = String((Number(inp.value) || 0) + inc);
      });
    });
    sheet.querySelector("[data-quick-set='0']").addEventListener("click", () => { inp.value = "0"; });
    sheet.querySelector("#measure-form").addEventListener("submit", e => {
      e.preventDefault();
      const val = Math.max(0, Number(inp.value) || 0);
      habit.checkins = habit.checkins || {};
      if (val <= 0) delete habit.checkins[day];
      else habit.checkins[day] = val;
      saveState(habit);
      closeModal();
      render();
    });
  }

  function openRoutineModal(routineId = null) {
    const existing = routineId ? state.routines.find(r => r.id === routineId && !r.deletedAt) : null;
    const r = existing || {
      name: "",
      emoji: "⏱️",
      color: "#f5b942",
      steps: [{ id: uid("st"), title: "Step 1", seconds: 120 }]
    };
    let steps = r.steps.map(s => ({ ...s }));

    function renderStepRows() {
      const box = document.querySelector("#rf-steps");
      if (!box) return;
      box.innerHTML = steps.map((s, idx) => `
        <div class="step-editor-row">
          <input class="input" style="height:36px" type="text" aria-label="Step ${idx + 1} name" placeholder="Step name" value="${esc(s.title)}" data-step-title="${idx}" />
          <input class="input" style="height:36px" type="number" min="0" aria-label="Step ${idx + 1} duration in seconds" placeholder="Sec" value="${s.seconds}" data-step-sec="${idx}" title="Seconds (0 = untimed)" />
          <button type="button" class="btn-danger btn-sm" style="width:34px;padding:0" aria-label="Remove step ${idx + 1}" data-step-del="${idx}">✕</button>
        </div>`).join("");
      box.querySelectorAll("[data-step-title]").forEach(el => {
        el.addEventListener("input", () => { steps[Number(el.dataset.stepTitle)].title = el.value; });
      });
      box.querySelectorAll("[data-step-sec]").forEach(el => {
        el.addEventListener("input", () => { steps[Number(el.dataset.stepSec)].seconds = Math.max(0, Math.round(Number(el.value) || 0)); });
      });
      box.querySelectorAll("[data-step-del]").forEach(el => {
        el.addEventListener("click", () => {
          if (steps.length <= 1) return;
          steps.splice(Number(el.dataset.stepDel), 1);
          renderStepRows();
        });
      });
    }

    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">${existing ? "Edit Routine" : "New Timed Routine"}</h3>
        <button type="button" class="icon-btn" data-action="close-modal">✕</button>
      </div>
      <form id="routine-form">
        <div class="field">
          <label for="rf-name">Routine Name</label>
          <input id="rf-name" name="routine-name" class="input" type="text" required maxlength="40" placeholder="e.g. Evening Reset" value="${esc(r.name)}" />
        </div>
        <div class="field">
          <div class="prompt-label">Icon</div>
          <div class="emoji-row">
            ${EMOJIS.map(em => `<button type="button" class="emoji-chip ${r.emoji === em ? "active" : ""}" data-pick-emoji="${em}">${em}</button>`).join("")}
          </div>
          <input id="rf-emoji" type="hidden" value="${esc(r.emoji)}" />
        </div>
        <div class="field">
          <div class="prompt-label">Accent Color</div>
          <div class="swatch-row">
            ${COLORS.map(col => `<button type="button" class="swatch ${r.color === col ? "active" : ""}" style="background:${col}" data-pick-color="${col}"></button>`).join("")}
          </div>
          <input id="rf-color" type="hidden" value="${esc(r.color)}" />
        </div>
        <div class="field">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
            <span class="prompt-label" style="margin:0">Steps (Title &amp; Seconds)</span>
            <button type="button" class="btn-ghost btn-sm" id="rf-add-step">+ Step</button>
          </div>
          <div id="rf-steps"></div>
        </div>
        <div class="modal-footer">
          ${existing ? `<button type="button" class="btn-danger" style="margin-right:auto" id="rf-delete">Delete</button>` : ""}
          <button type="button" class="btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn-gold">Save</button>
        </div>
      </form>
    `);

    const sheet = document.querySelector(".modal-sheet");
    renderStepRows();
    sheet.querySelector("#rf-add-step").addEventListener("click", () => {
      steps.push({ id: uid("st"), title: `Step ${steps.length + 1}`, seconds: 60 });
      renderStepRows();
    });
    sheet.querySelectorAll("[data-pick-emoji]").forEach(btn => {
      btn.addEventListener("click", () => {
        sheet.querySelectorAll("[data-pick-emoji]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        sheet.querySelector("#rf-emoji").value = btn.dataset.pickEmoji;
      });
    });
    sheet.querySelectorAll("[data-pick-color]").forEach(btn => {
      btn.addEventListener("click", () => {
        sheet.querySelectorAll("[data-pick-color]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        sheet.querySelector("#rf-color").value = btn.dataset.pickColor;
      });
    });
    if (existing) {
      sheet.querySelector("#rf-delete").addEventListener("click", () => {
        const now = Date.now();
        existing.deletedAt = now;
        existing.updatedAt = now;
        saveState();
        closeModal();
        render();
        showToast("Routine deleted");
      });
    }
    sheet.querySelector("#routine-form").addEventListener("submit", e => {
      e.preventDefault();
      const name = sheet.querySelector("#rf-name").value.trim();
      const cleanedSteps = steps.map(s => ({ id: s.id || uid("st"), title: s.title.trim() || "Step", seconds: Math.max(0, Number(s.seconds) || 0) }));
      if (!name || cleanedSteps.length === 0) return;
      const emoji = sheet.querySelector("#rf-emoji").value || "⏱️";
      const color = sanitizeHexColor(sheet.querySelector("#rf-color").value, "#f5b942");
      const now = Date.now();
      if (existing) {
        Object.assign(existing, { name, emoji, color, steps: cleanedSteps, updatedAt: now });
      } else {
        state.routines.push({ id: uid("rtn"), name, emoji, color, steps: cleanedSteps, completions: {}, updatedAt: now, deletedAt: null });
      }
      saveState();
      closeModal();
      render();
      showToast(existing ? "Routine updated" : "Routine created");
    });
  }

  function openRoutinePlayer(routineId) {
    const routine = state.routines.find(r => r.id === routineId && !r.deletedAt);
    if (!routine || routine.steps.length === 0) return;

    player = {
      routine,
      idx: 0,
      remaining: Number(routine.steps[0].seconds) || 0,
      total: Number(routine.steps[0].seconds) || 0,
      running: false,
      interval: null
    };

    function finishRoutine() {
      if (player.interval) clearInterval(player.interval);
      player.running = false;
      routine.completions = routine.completions || {};
      routine.completions[dateKey()] = true;
      saveState(routine);
      playChime("finish");
      closeModal();
      render();
      showToast(`Completed "${routine.name}"`);
    }

    function advanceStep(delta) {
      if (player.interval) clearInterval(player.interval);
      player.running = false;
      const next = player.idx + delta;
      if (next >= routine.steps.length) {
        finishRoutine();
        return;
      }
      if (next < 0) return;
      player.idx = next;
      player.total = Number(routine.steps[next].seconds) || 0;
      player.remaining = player.total;
      drawPlayer();
    }

    function toggleRun() {
      if (player.total === 0) {
        advanceStep(1);
        return;
      }
      if (player.running) {
        clearInterval(player.interval);
        player.interval = null;
        player.running = false;
      } else {
        player.running = true;
        player.interval = setInterval(() => {
          player.remaining -= 1;
          if (player.remaining <= 0) {
            player.remaining = 0;
            playChime("step");
            advanceStep(1);
          } else {
            drawPlayer();
          }
        }, 1000);
      }
      drawPlayer();
    }

    function drawPlayer() {
      const step = routine.steps[player.idx];
      const pct = player.total > 0 ? Math.round(((player.total - player.remaining) / player.total) * 100) : 100;
      openModal(`
        <div class="modal-head">
          <h3 class="modal-title">${esc(routine.emoji)} ${esc(routine.name)}</h3>
          <button type="button" class="icon-btn" data-action="close-modal">✕</button>
        </div>
        <div class="player-center">
          <div class="player-step-meta">Step ${player.idx + 1} of ${routine.steps.length}</div>
          <h2 class="player-step-title">${esc(step.title)}</h2>
          <div class="ring-wrap ring-wrap--lg">
            ${ringSvg(pct, 158, 12)}
            <div class="ring-value">
              <span class="player-time">${player.total > 0 ? formatClock(player.remaining) : "✓"}</span>
              <span class="ring-label">${player.total > 0 ? (player.running ? "Running" : "Paused") : "Untimed"}</span>
            </div>
          </div>
          <div class="player-controls">
            ${player.idx > 0 ? `<button type="button" class="btn-ghost" id="pl-prev">← Back</button>` : ""}
            <button type="button" class="btn-gold" id="pl-toggle" style="min-width:128px">
              ${player.total === 0 ? "Complete Step" : (player.running ? "⏸ Pause" : "▶ Start")}
            </button>
            ${player.total > 0 ? `<button type="button" class="btn-ghost" id="pl-plus">+30s</button>` : ""}
            <button type="button" class="btn-ghost" id="pl-next">${player.idx === routine.steps.length - 1 ? "Finish ✓" : "Next →"}</button>
          </div>
        </div>
      `);
      const sheet = document.querySelector(".modal-sheet");
      sheet.querySelector("#pl-toggle").addEventListener("click", toggleRun);
      sheet.querySelector("#pl-next").addEventListener("click", () => advanceStep(1));
      const prevBtn = sheet.querySelector("#pl-prev");
      if (prevBtn) prevBtn.addEventListener("click", () => advanceStep(-1));
      const plusBtn = sheet.querySelector("#pl-plus");
      if (plusBtn) {
        plusBtn.addEventListener("click", () => {
          player.remaining += 30;
          player.total += 30;
          drawPlayer();
        });
      }
    }

    drawPlayer();
  }

  function syncBadgeMeta(info) {
    if (!info || !info.signedIn) {
      return info?.status === "offline"
        ? { label: "Offline", cls: "sync-badge--offline" }
        : { label: "Local Only", cls: "sync-badge--idle" };
    }
    if (info.status === "syncing") return { label: "Syncing...", cls: "sync-badge--syncing" };
    if (info.status === "synced") return { label: "Synced", cls: "sync-badge--synced" };
    if (info.status === "offline") return { label: "Offline", cls: "sync-badge--offline" };
    if (info.status === "error") return { label: "Error", cls: "sync-badge--error" };
    return { label: "Connected", cls: "sync-badge--syncing" };
  }

  function updateSyncStatusUI(info) {
    const pill = document.getElementById("sync-status-pill");
    if (pill) {
      pill.classList.remove("is-synced", "is-error");
      if (!info || !info.signedIn) {
        if (info?.status === "offline") {
          pill.textContent = "Offline";
          pill.title = "Offline — local on-device storage";
        } else {
          pill.textContent = "Sign in";
          pill.title = "Sign in for Cloud Sync";
        }
      } else if (info.status === "syncing") {
        pill.textContent = "Syncing";
        pill.title = "Syncing with Supabase";
      } else if (info.status === "synced") {
        pill.textContent = "Synced";
        pill.classList.add("is-synced");
        pill.title = `Cloud synced (${window.ColdStartCloud?.formatRelativeTime(info.lastSyncedAt) || "Just now"})`;
      } else if (info.status === "error") {
        pill.textContent = "Sync error";
        pill.classList.add("is-error");
        pill.title = info.errorMessage || "Cloud sync error";
      } else if (info.status === "offline") {
        pill.textContent = "Offline";
        pill.title = "Offline — changes saved locally and will sync when online";
      } else {
        pill.textContent = "Cloud";
        pill.title = "Connected to Supabase Cloud Sync";
      }
    }

    const badge = document.getElementById("cs-live-badge");
    if (badge) {
      const meta = syncBadgeMeta(info);
      badge.className = `sync-badge ${meta.cls}`;
      badge.textContent = meta.label;
    }

    const lastEl = document.getElementById("cs-last-synced");
    if (lastEl && window.ColdStartCloud) {
      lastEl.textContent = `Last synced: ${window.ColdStartCloud.formatRelativeTime(info?.lastSyncedAt)}`;
    }

    const errEl = document.getElementById("cs-sync-error");
    if (errEl) {
      if (info?.status === "error" && info.errorMessage) {
        errEl.textContent = info.errorMessage;
        errEl.classList.remove("hidden");
      } else {
        errEl.textContent = "";
        errEl.classList.add("hidden");
      }
    }

    const syncBtn = document.getElementById("cs-sync-now");
    if (syncBtn) {
      syncBtn.disabled = info?.status === "syncing";
      syncBtn.textContent = info?.status === "syncing" ? "Syncing..." : "Sync Now";
    }
  }

  function d1BadgeMeta(info) {
    if (!info || !info.configured) {
      if (info?.status === "offline") return { label: "Offline", cls: "sync-badge--offline" };
      return { label: "Not configured", cls: "" };
    }
    if (info.status === "syncing") return { label: "Syncing...", cls: "sync-badge--syncing" };
    if (info.status === "synced") return { label: "Synced", cls: "sync-badge--synced" };
    if (info.status === "offline") return { label: "Offline", cls: "sync-badge--offline" };
    if (info.status === "error") return { label: "Error", cls: "sync-badge--error" };
    return { label: "Ready", cls: "sync-badge--syncing" };
  }

  function updateD1SyncUI(info) {
    const badge = document.getElementById("d1-live-badge");
    if (badge) {
      const meta = d1BadgeMeta(info);
      badge.className = `sync-badge ${meta.cls}`;
      badge.textContent = meta.label;
    }

    const lastEl = document.getElementById("d1-last-synced");
    if (lastEl && window.StoichD1) {
      const refNote = info?.lastRefCount > 0 ? ` · ${info.lastRefCount} ref` : "";
      lastEl.textContent = `Last synced: ${window.StoichD1.formatRelativeTime(info?.lastSyncedAt)}${refNote}`;
    }

    const errEl = document.getElementById("d1-sync-error");
    if (errEl) {
      if (info?.status === "error" && info.errorMessage) {
        errEl.textContent = info.errorMessage;
        errEl.classList.remove("hidden");
      } else {
        errEl.textContent = "";
        errEl.classList.add("hidden");
      }
    }

    const syncBtn = document.getElementById("d1-sync-now");
    if (syncBtn) {
      syncBtn.disabled = !info?.configured || info?.status === "syncing";
      syncBtn.textContent = info?.status === "syncing" ? "Syncing..." : "Sync D1";
    }
  }

  let landingVisible = false;
  let authReturnTarget = "app";

  function isCapacitorNative() {
    try {
      return Boolean(
        window.Capacitor &&
        typeof window.Capacitor.isNativePlatform === "function" &&
        window.Capacitor.isNativePlatform()
      );
    } catch (_) {
      return false;
    }
  }

  function isNativeOrStandalone() {
    if (location.protocol === "file:") return true;
    if (isCapacitorNative()) return true;
    if (window.ColdStartBridge) return true;
    if (window.webkit?.messageHandlers?.ColdStartIOS) return true;
    if (window.matchMedia?.("(display-mode: standalone)")?.matches) return true;
    if (window.navigator?.standalone === true) return true;
    return false;
  }

  function showLandingView() {
    const landing = document.getElementById("landing-view");
    if (!landing) return;
    closeModal();
    closeAuthScreen();
    landing.classList.remove("hidden");
    landing.scrollTop = 0;
    landingVisible = true;
  }

  function enterWebApp({ triggerOnboarding = true } = {}) {
    const landing = document.getElementById("landing-view");
    if (landing) landing.classList.add("hidden");
    landingVisible = false;
    render();
    if (triggerOnboarding && !state.settings.onboardingDone && currentTab === "today") {
      openQuickStartGuide(0);
    }
  }

  function closeAuthScreen() {
    const root = document.getElementById("auth-root");
    if (!root) return;
    root.classList.add("hidden");
    root.innerHTML = "";
  }

  function openAuthScreen(initialMode = "signin", opts = {}) {
    const root = document.getElementById("auth-root");
    const cloud = window.ColdStartCloud;
    if (!root || !cloud) return;

    authReturnTarget = opts?.returnTo === "landing" || (opts?.returnTo !== "app" && landingVisible)
      ? "landing"
      : "app";

    let mode = ["signin", "signup", "forgot", "recovery"].includes(initialMode) ? initialMode : "signin";
    let draftEmail = "";

    function drawAuthScreen() {
      const isSignup = mode === "signup";
      const isForgot = mode === "forgot";
      const isRecovery = mode === "recovery";
      const showGoogleSlot = mode === "signin" || mode === "signup";
      const showTabs = mode === "signin" || mode === "signup";
      const backLabel = authReturnTarget === "landing" ? "← Back to home" : "← Back to app";

      const title = isSignup
        ? "Create your account"
        : isForgot
          ? "Reset your password"
          : isRecovery
            ? "Set a new password"
            : "Sign in to Stoich";

      const subtitle = isSignup
        ? "Sync starts immediately across Android and web"
        : isForgot
          ? "Enter your email to receive a password reset link"
          : isRecovery
            ? "Choose a new password for your Stoich account"
            : "Sync your calculations, mechanism decks, readings, and lab logs";

      const submitLabel = isSignup
        ? "Create account"
        : isForgot
          ? "Send reset link"
          : isRecovery
            ? "Update password"
            : "Sign in";

      root.innerHTML = `
        <div class="auth-topbar">
          <button type="button" class="auth-back-btn" id="auth-back">${backLabel}</button>
        </div>
        <div class="auth-center">
          <div class="auth-card">
            <div class="auth-logo-mark" aria-hidden="true">
              <img src="./icon-192.png" alt="" class="brand-mark-img" />
            </div>
            <h2 class="auth-title">${title}</h2>
            <p class="auth-subtitle">${subtitle}</p>

            ${showTabs ? `
              <div class="auth-tabs" role="tablist" aria-label="Authentication mode">
                <button type="button" class="auth-tab-btn ${mode === "signin" ? "active" : ""}" id="auth-tab-signin" role="tab" aria-selected="${mode === "signin"}">Sign in</button>
                <button type="button" class="auth-tab-btn ${mode === "signup" ? "active" : ""}" id="auth-tab-signup" role="tab" aria-selected="${mode === "signup"}">Create account</button>
              </div>
            ` : ""}

            ${showGoogleSlot ? `
              <div id="auth-google-section" class="auth-google-section hidden">
                <button type="button" class="auth-google-btn" id="auth-google-btn">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.24 1.25-.96 2.31-2.04 3.02l3.3 2.56c1.92-1.77 3.04-4.38 3.04-7.48 0-.72-.06-1.41-.19-2.08H12z"/>
                    <path fill="#4285F4" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.3-2.56c-.9.61-2.06.98-3.32.98-2.55 0-4.72-1.72-5.49-4.04l-3.4 2.63C4.76 19.77 8.12 22 12 22z"/>
                    <path fill="#FBBC05" d="M6.51 13.96A5.99 5.99 0 0 1 6.2 12c0-.68.12-1.34.31-1.96L3.11 7.41A9.96 9.96 0 0 0 2 12c0 1.61.39 3.13 1.11 4.59l3.4-2.63z"/>
                    <path fill="#34A853" d="M12 6c1.47 0 2.79.51 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2 8.12 2 4.76 4.23 3.11 7.41l3.4 2.63C7.28 7.72 9.45 6 12 6z"/>
                  </svg>
                  <span>Continue with Google</span>
                </button>
                <div class="auth-divider"><span>or continue with email</span></div>
              </div>
            ` : ""}

            <form id="auth-form" class="auth-form" novalidate>
              ${!isRecovery ? `
                <div class="auth-field">
                  <label for="auth-email">Email</label>
                  <input id="auth-email" class="auth-input" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" value="${esc(draftEmail)}" required />
                </div>
              ` : ""}

              ${!isForgot ? `
                <div class="auth-field">
                  <label for="auth-password">${isRecovery ? "New Password" : "Password"}</label>
                  <div class="auth-pass-wrap">
                    <input id="auth-password" class="auth-input" type="password" autocomplete="${isSignup || isRecovery ? "new-password" : "current-password"}" placeholder="${isSignup || isRecovery ? "At least 6 characters" : "Your password"}" ${isSignup || isRecovery ? 'minlength="6"' : ""} required />
                    <button type="button" class="auth-pass-toggle" id="auth-pass-toggle" aria-label="Show password">Show</button>
                  </div>
                </div>
              ` : ""}

              <button type="submit" class="auth-submit-btn" id="auth-submit">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2.5"></rect>
                  <path d="M3 7l9 6 9-6"></path>
                </svg>
                <span id="auth-submit-label">${submitLabel}</span>
              </button>
            </form>

            <div id="auth-msg" class="sync-msg hidden" role="status" aria-live="polite"></div>

            <div class="auth-links">
              ${mode === "signin" ? `<button type="button" class="auth-link-btn" id="auth-go-forgot">Forgot your password?</button>` : ""}
              ${mode === "forgot" ? `<button type="button" class="auth-link-btn" id="auth-go-signin">Back to sign in</button>` : ""}
              ${mode === "recovery" ? `<button type="button" class="auth-link-btn" id="auth-go-back">Cancel and return to app</button>` : ""}
              <div class="auth-footnote">Offline-first: your local data merges safely when you sign in.</div>
            </div>
          </div>
        </div>
      `;

      const msgEl = root.querySelector("#auth-msg");
      const emailInp = root.querySelector("#auth-email");
      const passInp = root.querySelector("#auth-password");
      const passToggle = root.querySelector("#auth-pass-toggle");
      const submitBtn = root.querySelector("#auth-submit");
      const submitLabelEl = root.querySelector("#auth-submit-label");

      function showMsg(text, kind = "info") {
        if (!msgEl) return;
        msgEl.textContent = text;
        msgEl.className = `sync-msg ${kind === "error" ? "sync-msg--error" : kind === "ok" ? "sync-msg--ok" : ""}`;
      }

      function switchMode(nextMode) {
        if (mode === nextMode) return;
        if (emailInp) draftEmail = emailInp.value.trim();
        mode = nextMode;
        drawAuthScreen();
      }

      root.querySelector("#auth-back").addEventListener("click", closeAuthScreen);
      const cancelBackBtn = root.querySelector("#auth-go-back");
      if (cancelBackBtn) cancelBackBtn.addEventListener("click", closeAuthScreen);

      const tabSignin = root.querySelector("#auth-tab-signin");
      if (tabSignin) tabSignin.addEventListener("click", () => switchMode("signin"));
      const tabSignup = root.querySelector("#auth-tab-signup");
      if (tabSignup) tabSignup.addEventListener("click", () => switchMode("signup"));

      if (passToggle && passInp) {
        passToggle.addEventListener("click", () => {
          const nextVisible = passInp.type === "password";
          passInp.type = nextVisible ? "text" : "password";
          passToggle.textContent = nextVisible ? "Hide" : "Show";
          passToggle.setAttribute("aria-label", nextVisible ? "Hide password" : "Show password");
        });
      }

      const goForgot = root.querySelector("#auth-go-forgot");
      if (goForgot) goForgot.addEventListener("click", () => switchMode("forgot"));

      const goSignin = root.querySelector("#auth-go-signin");
      if (goSignin) goSignin.addEventListener("click", () => switchMode("signin"));

      const googleSection = root.querySelector("#auth-google-section");
      const googleBtn = root.querySelector("#auth-google-btn");
      if (googleSection && googleBtn && location.protocol.startsWith("http")) {
        cloud.checkAuthProviders()
          .then(providers => {
            if (providers?.google && !root.classList.contains("hidden")) {
              googleSection.classList.remove("hidden");
            }
          })
          .catch(() => {});

        googleBtn.addEventListener("click", () => {
          try {
            cloud.signInWithGoogle();
          } catch (err) {
            showMsg(err?.message || "Google sign-in is unavailable.", "error");
          }
        });
      }

      root.querySelector("#auth-form").addEventListener("submit", async e => {
        e.preventDefault();
        const email = emailInp ? emailInp.value.trim() : "";
        const password = passInp ? passInp.value : "";

        submitBtn.disabled = true;
        submitLabelEl.textContent = isSignup
          ? "Creating account..."
          : isForgot
            ? "Sending..."
            : isRecovery
              ? "Updating..."
              : "Signing in...";

        try {
          if (mode === "signin") {
            await cloud.signInWithPassword(email, password);
            closeAuthScreen();
            enterWebApp({ triggerOnboarding: false });
            showToast("Signed in — syncing data");
          } else if (mode === "signup") {
            const res = await cloud.signUpWithPassword(email, password);
            if (res.session) {
              closeAuthScreen();
              enterWebApp({ triggerOnboarding: false });
              showToast("Account created — cloud sync active");
            } else if (res.needsEmailConfirmation) {
              showMsg(
                res.alreadyRegistered
                  ? "An account with this email already exists. Try signing in instead."
                  : "Account created. Check your inbox to confirm, or disable Confirm email in Supabase Auth settings for instant signup.",
                res.alreadyRegistered ? "error" : "ok"
              );
              submitBtn.disabled = false;
              submitLabelEl.textContent = submitLabel;
            }
          } else if (mode === "forgot") {
            await cloud.resetPassword(email);
            showMsg("Password reset email sent. Check your inbox.", "ok");
            submitBtn.disabled = false;
            submitLabelEl.textContent = submitLabel;
          } else if (mode === "recovery") {
            await cloud.updatePassword(password);
            closeAuthScreen();
            enterWebApp({ triggerOnboarding: false });
            showToast("Password updated");
          }
        } catch (err) {
          showMsg(err?.message || "Authentication failed.", "error");
          submitBtn.disabled = false;
          submitLabelEl.textContent = submitLabel;
        }
      });

      if (emailInp && !draftEmail) {
        setTimeout(() => emailInp.focus(), 40);
      } else if (passInp) {
        setTimeout(() => passInp.focus(), 40);
      }
    }

    root.classList.remove("hidden");
    drawAuthScreen();
  }

  function renderCloudSyncSection(container) {
    const cloud = window.ColdStartCloud;
    if (!cloud || !container) return;

    const info = cloud.getStatus();
    const badge = syncBadgeMeta(info);

    if (info.signedIn && info.user) {
      container.innerHTML = `
        <section class="sync-card" aria-label="Cloud Sync">
          <div class="sync-card-head">
            <h4 class="sync-card-title">Cloud Sync (Supabase)</h4>
            <span id="cs-live-badge" class="sync-badge ${badge.cls}">${esc(badge.label)}</span>
          </div>
          <div class="sync-user-box">
            <div class="sync-user-email">${esc(info.user.email || info.user.id)}</div>
            <div id="cs-last-synced" class="sync-meta">Last synced: ${esc(cloud.formatRelativeTime(info.lastSyncedAt))}</div>
          </div>
          <div id="cs-sync-error" class="sync-msg sync-msg--error ${info.status === "error" && info.errorMessage ? "" : "hidden"}">${esc(info.errorMessage || "")}</div>
          <div class="sync-row" style="margin-top:10px">
            <button type="button" class="btn-gold btn-sm" id="cs-sync-now" style="flex:1" ${info.status === "syncing" ? "disabled" : ""}>
              ${info.status === "syncing" ? "Syncing..." : "Sync Now"}
            </button>
            <button type="button" class="btn-danger btn-sm" id="cs-sign-out">Sign Out</button>
          </div>
        </section>
      `;

      container.querySelector("#cs-sync-now").addEventListener("click", async () => {
        const res = await cloud.syncNow();
        if (res.ok) {
          render();
          showToast("Cloud sync complete");
        } else if (res.offline) {
          showToast("Offline — will sync when connected");
        } else if (res.error) {
          showToast(res.error);
        }
      });

      container.querySelector("#cs-sign-out").addEventListener("click", async () => {
        await cloud.signOut();
        renderCloudSyncSection(container);
        showToast("Signed out (local data kept)");
      });
      return;
    }

    container.innerHTML = `
      <section class="sync-card" aria-label="Cloud Sync">
        <div class="sync-card-head">
          <h4 class="sync-card-title">Cloud Sync</h4>
          <span id="cs-live-badge" class="sync-badge ${badge.cls}">${esc(badge.label)}</span>
        </div>

        <p style="margin:0 0 12px;font-size:12.5px;color:var(--text-sec);line-height:1.45">
          Sign in or create a free account to sync your habits, Pomodoro timers, and journal across Web, Android, and iOS.
        </p>

        <div class="sync-row">
          <button type="button" class="btn-gold btn-sm" id="cs-open-signin" style="flex:1;height:38px">Sign in</button>
          <button type="button" class="btn-ghost btn-sm" id="cs-open-signup" style="flex:1;height:38px">Create Account</button>
        </div>
      </section>
    `;

    container.querySelector("#cs-open-signin").addEventListener("click", () => {
      closeModal();
      openAuthScreen("signin");
    });

    container.querySelector("#cs-open-signup").addEventListener("click", () => {
      closeModal();
      openAuthScreen("signup");
    });
  }

  function renderD1SyncSection(container) {
    const d1 = window.StoichD1;
    if (!d1 || !container) return;

    const cfg = d1.getConfig();
    const info = d1.getStatus();
    const badge = d1BadgeMeta(info);
    const refNote = info.lastRefCount > 0 ? ` · ${info.lastRefCount} ref` : "";

    const dirty = typeof d1.getDirtySummary === "function" ? d1.getDirtySummary() : null;
    const photoDirty = dirty && dirty.photos > 0 ? `, photos ${dirty.photos}` : "";
    const dirtyMeta = dirty && dirty.total > 0
      ? ` · Pending: ${dirty.total} (shell ${dirty.shell}, pchem ${dirty.pchem}, orgo ${dirty.orgo}, lab ${dirty.lab}${photoDirty})`
      : "";

    container.innerHTML = `
      <section class="sync-card" aria-label="Cloudflare D1 Sync">
        <div class="sync-card-head">
          <h4 class="sync-card-title">Full-App Sync (Cloudflare D1 + R2)</h4>
          <span id="d1-live-badge" class="sync-badge ${badge.cls}">${esc(badge.label)}</span>
        </div>
        <p style="margin:0 0 10px;font-size:12px;color:var(--text-sec);line-height:1.45">
          Delta-syncs Habits, Tasks, Notes, Runs, Physical Chemistry, Organic Mechanisms, Lab Scanner, NUTRO LK, and compressed OCR photos (R2 vault) via your Stoich Worker.
        </p>
        ${info.configured ? `
          <div class="sync-user-box">
            <div class="sync-user-email">${esc(info.userId)}</div>
            <div id="d1-last-synced" class="sync-meta">Last synced: ${esc(d1.formatRelativeTime(info.lastSyncedAt))}${esc(refNote)}${esc(dirtyMeta)}</div>
          </div>
        ` : ""}
        <div id="d1-sync-error" class="sync-msg sync-msg--error ${info.status === "error" && info.errorMessage ? "" : "hidden"}">${esc(info.errorMessage || "")}</div>
        <details class="sync-details" ${info.configured ? "" : "open"} style="margin-top:8px">
          <summary><span>Worker &amp; API key settings</span><span style="font-weight:400;color:var(--text-muted)">${info.configured ? "Edit" : "Setup"}</span></summary>
          <div class="sync-details-body">
            <div class="field" style="margin:0">
              <label for="d1-base-url">Worker URL</label>
              <input id="d1-base-url" name="d1-base-url" class="input" type="url" value="${esc(cfg.baseUrl || d1.DEFAULT_D1_BASE_URL)}" placeholder="https://stoich-backend.thebillybats1.workers.dev" />
            </div>
            <div class="field" style="margin:0">
              <label for="d1-api-key">API key (stored locally only)</label>
              <input id="d1-api-key" name="d1-api-key" class="input" type="password" autocomplete="off" value="${esc(cfg.apiKey)}" placeholder="Enter Worker API_KEY secret" />
            </div>
            <div class="field" style="margin:0">
              <label for="d1-user-id">User ID (optional)</label>
              <input id="d1-user-id" name="d1-user-id" class="input" type="text" maxlength="64" value="${esc(cfg.userId)}" placeholder="${esc(info.userId || d1.DEFAULT_USER_ID)}" />
            </div>
            <div class="sync-row" style="margin-top:2px">
              <button type="button" class="btn-ghost btn-sm" id="d1-test-btn" style="flex:1">Test</button>
              <button type="button" class="btn-gold btn-sm" id="d1-save-btn" style="flex:1">Save D1</button>
              ${info.configured ? `<button type="button" class="btn-danger btn-sm" id="d1-clear-btn">Clear</button>` : ""}
            </div>
          </div>
        </details>
        <div class="sync-row" style="margin-top:8px">
          <button type="button" class="btn-gold btn-sm" id="d1-sync-now" style="flex:1" ${!info.configured || info.status === "syncing" ? "disabled" : ""}>
            ${info.status === "syncing" ? "Syncing..." : "Sync D1"}
          </button>
        </div>
      </section>
    `;

    const urlInput = container.querySelector("#d1-base-url");
    const keyInput = container.querySelector("#d1-api-key");
    const uidInput = container.querySelector("#d1-user-id");

    container.querySelector("#d1-test-btn")?.addEventListener("click", async () => {
      const btn = container.querySelector("#d1-test-btn");
      btn.disabled = true;
      btn.textContent = "Testing...";
      try {
        const res = await d1.testConnection({
          baseUrl: urlInput.value.trim(),
          apiKey: keyInput.value.trim(),
          userId: uidInput.value.trim()
        });
        showToast(res.authChecked ? `D1 connected (${res.userId})` : "Worker reachable (add API key to sync)");
      } catch (err) {
        showToast(err?.message || "Connection failed");
      } finally {
        btn.disabled = false;
        btn.textContent = "Test";
      }
    });

    container.querySelector("#d1-save-btn")?.addEventListener("click", () => {
      try {
        const apiKey = keyInput.value.trim();
        d1.setConfig({
          baseUrl: urlInput.value.trim(),
          apiKey,
          userId: uidInput.value.trim(),
          enabled: Boolean(apiKey)
        });
        renderD1SyncSection(container);
        if (apiKey) {
          showToast("D1 sync saved — syncing...");
          d1.syncNow().then(res => {
            if (res.ok) {
              render();
              showToast(`D1 synced (↓${res.pulled} ↑${res.pushed})`);
            } else if (res.error) {
              showToast(res.error);
            }
          });
        } else {
          showToast("D1 URL saved (enter API key to enable sync)");
        }
      } catch (err) {
        showToast(err?.message || "Invalid D1 settings");
      }
    });

    container.querySelector("#d1-clear-btn")?.addEventListener("click", () => {
      d1.clearConfig();
      renderD1SyncSection(container);
      showToast("D1 sync disconnected (local data kept)");
    });

    container.querySelector("#d1-sync-now")?.addEventListener("click", async () => {
      const res = await d1.syncNow();
      if (res.ok) {
        render();
        showToast(`D1 synced (↓${res.pulled} ↑${res.pushed})`);
      } else if (res.offline) {
        showToast("Offline — will sync when connected");
      } else if (res.error) {
        showToast(res.error);
      }
    });
  }

  let quickStartModalActive = false;

  function markOnboardingDone() {
    if (!state.settings.onboardingDone) {
      state.settings.onboardingDone = true;
      saveState(state.settings);
    }
  }

  function openQuickStartGuide(startStep = 0) {
    let step = Math.max(0, Math.min(3, Number(startStep) || 0));
    let draftName = state.settings.name === "Friend" ? "" : (state.settings.name || "");
    quickStartModalActive = true;

    const slides = [
      {
        icon: iconSvg("dial"),
        tag: "Step 1 of 4 · Overview",
        heading: "Offline chemistry workbench",
        copy: "Stoich brings together physical chemistry calculators, organic mechanism drills, instrument OCR, protocol tracking, and lab notes in one local-first app.",
        body: () => `
          <div class="field" style="text-align:left;margin-bottom:12px">
            <label for="qs-name-input">Display name (optional)</label>
            <input id="qs-name-input" class="input" type="text" maxlength="24" placeholder="Your name" value="${esc(draftName)}" />
          </div>
          <div class="qs-feature-list" style="margin-bottom:8px">
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("check")}</span>
              <div>
                <div class="qs-feature-title">Local by default</div>
                <div class="qs-feature-desc">All calculations and datasets stay on your device without an account.</div>
              </div>
            </div>
          </div>
        `
      },
      {
        icon: iconSvg("habitsSolid"),
        tag: "Step 2 of 4 · Protocol",
        heading: "Track protocol habits, tasks, and notes",
        copy: "Check off daily lab habits, run timed bench intervals, and log observations under the Log tab.",
        body: () => `
          <div class="qs-feature-list">
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("habitsSolid")}</span>
              <div>
                <div class="qs-feature-title">Protocol habits (55% of score)</div>
                <div class="qs-feature-desc">Tap any day in the 7-day grid to log check-ins or measurable targets.</div>
              </div>
            </div>
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("timerSolid")}</span>
              <div>
                <div class="qs-feature-title">Timed routines (25% of score)</div>
                <div class="qs-feature-desc">Run step-by-step protocol timers with offline audio chimes.</div>
              </div>
            </div>
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("bookSolid")}</span>
              <div>
                <div class="qs-feature-title">Lab log notes (20% of score)</div>
                <div class="qs-feature-desc">Record session state, experimental outcomes, and exported reading tables.</div>
              </div>
            </div>
          </div>
        `
      },
      {
        icon: iconSvg("timerSolid"),
        tag: "Step 3 of 4 · Timers",
        heading: "Focus cycles and protocol alerts",
        copy: "Switch between Pomodoro intervals and timed routines inside Protocol → Timers.",
        body: () => `
          <div class="qs-feature-list">
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("routinesSolid")}</span>
              <div>
                <div class="qs-feature-title">Configurable 4-session cycles</div>
                <div class="qs-feature-desc">Defaults to 25m focus, 5m short break, and 15m long break.</div>
              </div>
            </div>
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("bellSolid")}</span>
              <div>
                <div class="qs-feature-title">Task-specific alerts</div>
                <div class="qs-feature-desc">Schedule local notifications for lab prep, soaking pulses, or study blocks.</div>
              </div>
            </div>
          </div>
        `
      },
      {
        icon: iconSvg("trendSolid"),
        tag: "Step 4 of 4 · Sync and backup",
        heading: "Keep Android and web aligned",
        copy: "Stoich works offline on Android and web, with optional deterministic sync and JSON backups.",
        body: () => `
          <div class="qs-feature-list">
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("check")}</span>
              <div>
                <div class="qs-feature-title">Optional cloud sync</div>
                <div class="qs-feature-desc">Open Settings → Cloud Sync to sign in and merge edits across devices without losing offline logs.</div>
              </div>
            </div>
            <div class="qs-feature-item">
              <span class="qs-feature-icon">${iconSvg("bookOpen")}</span>
              <div>
                <div class="qs-feature-title">Local JSON backup</div>
                <div class="qs-feature-desc">Export or import JSON snapshots anytime with Merge or Overwrite.</div>
              </div>
            </div>
          </div>
        `
      }
    ];

    function finishGuide(openTab = null) {
      const cleaned = draftName.trim();
      if (cleaned) {
        state.settings.name = cleaned;
      }
      state.settings.onboardingDone = true;
      quickStartModalActive = false;
      saveState(state.settings);
      closeModal();
      if (openTab === "pomodoro") {
        currentTab = "protocol";
        protocolSubTab = "timers";
        routinesSubTab = "pomodoro";
      }
      render();
      showToast(cleaned ? `Saved profile for ${cleaned}` : "Setup complete");
    }

    function drawSlide() {
      const s = slides[step];
      const dots = slides.map((_, idx) => `<span class="qs-dot ${idx === step ? "active" : ""}"></span>`).join("");
      openModal(`
        <div class="modal-head" style="margin-bottom:8px">
          <span class="qs-modal-step-tag">${esc(s.tag)}</span>
          <button type="button" class="icon-btn icon-btn--sm" id="qs-skip-top" aria-label="Close guide">${iconSvg("x")}</button>
        </div>
        <div class="qs-modal-hero">
          <div class="qs-modal-icon" aria-hidden="true">${s.icon}</div>
          <h3 class="qs-modal-heading">${esc(s.heading)}</h3>
          <p class="qs-modal-copy">${esc(s.copy)}</p>
          ${s.body()}
        </div>
        <div class="qs-dots" aria-hidden="true">${dots}</div>
        <div class="modal-footer" style="margin-top:8px">
          ${step === 0
            ? `<button type="button" class="btn-ghost" style="margin-right:auto" id="qs-skip-btn">Skip</button>`
            : `<button type="button" class="btn-ghost" style="margin-right:auto" id="qs-prev-btn">← Back</button>`}
          ${step < slides.length - 1
            ? `<button type="button" class="btn-gold" id="qs-next-btn">Next →</button>`
            : `<button type="button" class="btn-gold" id="qs-done-btn">Done</button>`}
        </div>
      `);

      const sheet = document.querySelector(".modal-sheet");
      if (!sheet) return;
      const nameInput = sheet.querySelector("#qs-name-input");
      if (nameInput) {
        nameInput.addEventListener("input", () => {
          draftName = nameInput.value;
        });
      }

      const closeSkip = () => {
        quickStartModalActive = false;
        markOnboardingDone();
        closeModal();
        render();
      };
      sheet.querySelector("#qs-skip-top")?.addEventListener("click", closeSkip);
      sheet.querySelector("#qs-skip-btn")?.addEventListener("click", closeSkip);
      sheet.querySelector("#qs-prev-btn")?.addEventListener("click", () => {
        step = Math.max(0, step - 1);
        drawSlide();
      });
      sheet.querySelector("#qs-next-btn")?.addEventListener("click", () => {
        step = Math.min(slides.length - 1, step + 1);
        drawSlide();
      });
      sheet.querySelector("#qs-done-btn")?.addEventListener("click", () => finishGuide());
    }

    drawSlide();
  }

  function openIosInstallModal() {
    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">Install Stoich on iPhone</h3>
        <button type="button" class="icon-btn icon-btn--sm" data-action="close-modal" aria-label="Close">${iconSvg("x")}</button>
      </div>
      <p class="section-meta" style="margin:0 0 12px;line-height:1.45">
        Install Stoich as an offline iOS web app directly from Safari:
      </p>
      <div class="qs-feature-list">
        <div class="qs-feature-item">
          <span class="mono-meta">01</span>
          <div>
            <div class="qs-feature-title">Tap the Share button in Safari</div>
            <div class="qs-feature-desc">Select the Share icon in Safari's bottom toolbar.</div>
          </div>
        </div>
        <div class="qs-feature-item">
          <span class="mono-meta">02</span>
          <div>
            <div class="qs-feature-title">Tap Add to Home Screen</div>
            <div class="qs-feature-desc">Scroll down the share sheet, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</div>
          </div>
        </div>
        <div class="qs-feature-item">
          <span class="mono-meta">03</span>
          <div>
            <div class="qs-feature-title">Launch from your Home Screen</div>
            <div class="qs-feature-desc">Runs full-screen offline with local storage and optional Supabase sync.</div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-gold" data-action="close-modal">Done</button>
      </div>
    `);
  }

  function openSettingsModal() {
    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">Settings and sync</h3>
        <button type="button" class="icon-btn icon-btn--sm" data-action="close-modal" aria-label="Close">${iconSvg("x")}</button>
      </div>
      <div class="field">
        <label for="sf-name">Display name</label>
        <input id="sf-name" name="display-name" class="input" type="text" maxlength="24" value="${esc(state.settings.name || "")}" placeholder="Your name" />
      </div>
      <div class="field" style="display:flex;align-items:center;justify-content:space-between;padding:8px 0">
        <label for="sf-sound" style="margin:0">Routine timer chimes</label>
        <input id="sf-sound" name="sound-enabled" type="checkbox" ${state.settings.soundEnabled ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--accent)" />
      </div>
      <div class="field" style="display:flex;gap:8px;margin:4px 0 12px">
        <button type="button" class="btn-ghost btn-sm" id="sf-quickstart" style="flex:1">Quick start guide</button>
        ${!window.ColdStartBridge && !isCapacitorNative() && location.protocol.startsWith("http")
          ? `<a class="btn-ghost btn-sm" id="sf-download-apk" href="https://github.com/thebillybats1-glitch/Stoich/releases/latest" target="_blank" rel="noopener noreferrer" style="flex:1;text-decoration:none">Android APK</a>`
          : ""}
      </div>
      <div id="sf-cloud-sync-slot"></div>
      <div id="sf-d1-sync-slot"></div>
      <div class="field" style="margin-top:12px">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <label for="sf-backup" style="margin:0">Local JSON backup</label>
          <div style="display:flex;gap:8px">
            <button type="button" class="btn-ghost btn-sm" id="sf-load-file">Load .json</button>
            <button type="button" class="btn-ghost btn-sm" id="sf-download">Save .json</button>
          </div>
        </div>
        <input id="sf-file" type="file" aria-label="Load local JSON backup file" accept=".json,application/json" style="display:none" />
        <textarea id="sf-backup" name="backup-json" class="textarea" style="font-family:var(--font-mono);font-size:12px;min-height:92px" placeholder="Export JSON or import a Stoich or legacy backup file, then choose Merge or Overwrite"></textarea>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button type="button" class="btn-ghost btn-sm" id="sf-export" style="flex:1">Export JSON</button>
          <button type="button" class="btn-gold btn-sm" id="sf-import-merge" style="flex:1">Merge</button>
          <button type="button" class="btn-danger btn-sm" id="sf-import-overwrite" style="flex:1">Overwrite</button>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-danger" style="margin-right:auto" id="sf-reset">Reset all</button>
        <button type="button" class="btn-gold" id="sf-save">Save</button>
      </div>
    `);

    const sheet = document.querySelector(".modal-sheet");
    const backupArea = sheet.querySelector("#sf-backup");
    const fileInput = sheet.querySelector("#sf-file");
    renderCloudSyncSection(sheet.querySelector("#sf-cloud-sync-slot"));
    renderD1SyncSection(sheet.querySelector("#sf-d1-sync-slot"));
    sheet.querySelector("#sf-quickstart")?.addEventListener("click", () => openQuickStartGuide(0));
    sheet.querySelector("#sf-ios-install")?.addEventListener("click", openIosInstallModal);

    function parseBackupInput() {
      const text = backupArea.value.trim();
      if (!text) throw new Error("Empty backup");
      if (text.length > 2000000) throw new Error("Backup too large");
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.habits)) {
        throw new Error("Invalid backup");
      }
      return parsed;
    }

    sheet.querySelector("#sf-export").addEventListener("click", () => {
      const json = JSON.stringify(state, null, 2);
      backupArea.value = json;
      backupArea.select();
      try { navigator.clipboard?.writeText(json); } catch (_) {}
      showToast("Backup JSON ready");
    });

    sheet.querySelector("#sf-download").addEventListener("click", () => {
      const json = JSON.stringify(state, null, 2);
      backupArea.value = json;
      try {
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `stoich-backup-${dateKey()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Backup file saved");
      } catch (_) {
        showToast("Backup JSON ready in box");
      }
    });

    sheet.querySelector("#sf-load-file").addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });

    fileInput.addEventListener("change", () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        backupArea.value = String(reader.result || "");
        showToast("File loaded — choose Merge or Overwrite");
      };
      reader.onerror = () => showToast("Could not read file");
      reader.readAsText(file);
    });

    sheet.querySelector("#sf-import-merge").addEventListener("click", () => {
      try {
        const parsed = parseBackupInput();
        state = mergeStates(state, parsed);
        saveState();
        closeModal();
        render();
        showToast("Backup merged");
      } catch (_) {
        showToast("Invalid JSON backup");
      }
    });

    sheet.querySelector("#sf-import-overwrite").addEventListener("click", () => {
      try {
        const parsed = parseBackupInput();
        state = migrateState(parsed, Date.now());
        saveState();
        closeModal();
        render();
        showToast("Backup overwritten");
      } catch (_) {
        showToast("Invalid JSON backup");
      }
    });

    let resetArmed = false;
    sheet.querySelector("#sf-reset").addEventListener("click", e => {
      if (!resetArmed) {
        resetArmed = true;
        e.target.textContent = "Tap again to confirm";
        return;
      }
      state = createDefaultState();
      saveState();
      closeModal();
      render();
      showToast("Data reset");
    });

    sheet.querySelector("#sf-save").addEventListener("click", () => {
      state.settings.name = sheet.querySelector("#sf-name").value.trim() || "Friend";
      state.settings.soundEnabled = sheet.querySelector("#sf-sound").checked;
      saveState(state.settings);
      closeModal();
      render();
      showToast("Settings saved");
    });
  }

  /* -------------------- Event Binding -------------------- */
  function bindViewEvents() {
    const main = document.getElementById("main-content");

    main.querySelectorAll("[data-action='go-tab']").forEach(el => {
      el.addEventListener("click", () => {
        const target = el.dataset.tab;
        if (target === "today") {
          navigateToTab("protocol", { recordHistory: true, subRoute: "habits" });
        } else if (target === "todos") {
          navigateToTab("protocol", { recordHistory: true, subRoute: "tasks" });
        } else if (target === "routines") {
          navigateToTab("protocol", { recordHistory: true, subRoute: "timers" });
        } else if (target === "journal") {
          navigateToTab("log", { recordHistory: true, subRoute: "notes" });
        } else if (target === "score") {
          navigateToTab("log", { recordHistory: true, subRoute: "score" });
        } else {
          navigateToTab(target, { recordHistory: true });
        }
      });
    });

    main.querySelectorAll("[data-action='set-protocol-subtab']").forEach(el => {
      el.addEventListener("click", () => {
        const sub = el.dataset.subtab;
        protocolSubTab = ["habits", "tasks", "timers"].includes(sub) ? sub : "habits";
        syncHashForCurrentTab();
        render();
      });
    });

    main.querySelectorAll("[data-action='set-log-subtab']").forEach(el => {
      el.addEventListener("click", () => {
        const sub = el.dataset.subtab;
        logSubTab = ["notes", "readings", "dossier", "score"].includes(sub) ? sub : "notes";
        syncHashForCurrentTab();
        render();
      });
    });

    main.querySelector("#wb-run-select")?.addEventListener("change", e => {
      state.settings.activeExperimentId = e.target.value || null;
      saveState(state.settings);
      render();
    });

    main.querySelectorAll("[data-action='open-run-dossier']").forEach(el => {
      el.addEventListener("click", () => {
        logSubTab = "dossier";
        navigateToTab("log", { recordHistory: true, subRoute: "dossier" });
      });
    });

    main.querySelectorAll("[data-action='open-new-run']").forEach(el => {
      el.addEventListener("click", () => {
        openModal(`
          <div class="modal-head">
            <h3 class="modal-title">New experiment run</h3>
            <button type="button" class="icon-btn icon-btn--sm" data-action="close-modal" aria-label="Close">${iconSvg("x")}</button>
          </div>
          <div class="field">
            <label for="run-title">Run title</label>
            <input id="run-title" class="input" type="text" maxlength="100" placeholder="Exp 04 — Acetic Acid Titration" />
          </div>
          <div class="field">
            <label for="run-obj">Objective (optional)</label>
            <textarea id="run-obj" class="textarea" rows="3" maxlength="400" placeholder="Determine molarity of unknown CH3COOH via potentiometric titration"></textarea>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn-ghost" data-action="close-modal">Cancel</button>
            <button type="button" class="btn-gold" id="run-save">Create &amp; set active</button>
          </div>
        `);
        document.getElementById("run-save")?.addEventListener("click", () => {
          const title = (document.getElementById("run-title")?.value || "").trim();
          const objective = (document.getElementById("run-obj")?.value || "").trim();
          if (!title) { showToast("Enter a run title"); return; }
          const now = Date.now();
          const exp = { id: uid("exp"), title, objective, status: "active", createdAt: now, updatedAt: now, deletedAt: null };
          state.experiments = [exp, ...(state.experiments || [])];
          state.settings.activeExperimentId = exp.id;
          state.settings.updatedAt = now;
          saveState();
          closeModal();
          render();
          showToast(`Active run: ${title}`);
        });
      });
    });

    main.querySelectorAll("[data-action='set-active-run']").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.dataset.id;
        state.settings.activeExperimentId = state.settings.activeExperimentId === id ? null : id;
        saveState(state.settings);
        render();
      });
    });

    main.querySelectorAll("[data-action='del-run']").forEach(el => {
      el.addEventListener("click", () => {
        const id = el.dataset.id;
        const now = Date.now();
        const found = (state.experiments || []).find(e => e.id === id);
        if (!found) return;
        found.deletedAt = now;
        found.updatedAt = now;
        if (state.settings.activeExperimentId === id) {
          state.settings.activeExperimentId = null;
          state.settings.updatedAt = now;
        }
        saveState();
        render();
        showToast("Run deleted");
      });
    });

    const buildRunMarkdown = exp => {
      const mods = ensureModulesContainer();
      const readings = (mods.lab?.readings || []).filter(r => !r.deletedAt && (r.experimentId === exp.id || r.sessionTag === exp.title));
      const calcs = (mods.pchem?.pinnedCalcs || []).filter(c => !c.deletedAt && c.experimentId === exp.id);
      const lines = [`# ${exp.title}`, ""];
      if (exp.objective) lines.push(`**Objective:** ${exp.objective}`, "");
      lines.push(`**Date:** ${new Date(exp.createdAt).toLocaleDateString()}`, "");
      if (calcs.length > 0) {
        lines.push("## PChem Calculations", "");
        for (const c of calcs) lines.push(`- **${c.title}:** ${c.resultSummary}`);
        lines.push("");
      }
      if (readings.length > 0) {
        lines.push(formatLabReadingsMdLocal(readings, "Lab Readings"), "");
      }
      return lines.join("\n");
    };

    main.querySelectorAll("[data-action='export-run-md']").forEach(el => {
      el.addEventListener("click", () => {
        const exp = (state.experiments || []).find(e => e.id === el.dataset.id && !e.deletedAt);
        if (!exp) return;
        const md = buildRunMarkdown(exp);
        navigator.clipboard?.writeText(md).then(() => showToast("Copied lab report Markdown")).catch(() => showToast("Clipboard unavailable"));
      });
    });

    main.querySelectorAll("[data-action='export-run-json']").forEach(el => {
      el.addEventListener("click", () => {
        const exp = (state.experiments || []).find(e => e.id === el.dataset.id && !e.deletedAt);
        if (!exp) return;
        const mods = ensureModulesContainer();
        const bundle = {
          version: SCHEMA_VERSION,
          settings: state.settings,
          habits: [],
          todos: [],
          routines: [],
          reminders: [],
          journal: {},
          experiments: [exp],
          modules: {
            pchem: { pinnedCalcs: (mods.pchem?.pinnedCalcs || []).filter(c => c.experimentId === exp.id), customConstants: {} },
            orgo: { deckProgress: {}, sm2Schedule: {} },
            lab: { readings: (mods.lab?.readings || []).filter(r => r.experimentId === exp.id || r.sessionTag === exp.title) },
            nutro: createDefaultNutroState()
          }
        };
        const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `stoich-run-${exp.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Exported shareable run bundle");
      });
    });

    main.querySelectorAll("[data-action='export-run-html']").forEach(el => {
      el.addEventListener("click", () => {
        const exp = (state.experiments || []).find(e => e.id === el.dataset.id && !e.deletedAt);
        if (!exp) return;
        const md = buildRunMarkdown(exp);
        const html = `<!doctype html><html><head><meta charset="utf-8"><title>${esc(exp.title)}</title><style>body{font-family:system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;color:#111;line-height:1.5}pre{white-space:pre-wrap;background:#f5f6f8;padding:16px;border-radius:8px;font-family:ui-monospace,monospace;font-size:13px}@media print{button{display:none}}</style></head><body><button onclick="window.print()" style="margin-bottom:16px;padding:8px 14px">Print / Save PDF</button><pre>${esc(md)}</pre></body></html>`;
        const blob = new Blob([html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `stoich-report-${exp.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30)}.html`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Saved printable report (.html)");
      });
    });

    main.querySelectorAll("[data-action='bench-timer']").forEach(el => {
      el.addEventListener("click", () => {
        startLabTimer({ task: el.dataset.label || "Lab Timer", durationMin: Number(el.dataset.min) || 15 });
      });
    });

    main.querySelectorAll("[data-action='open-wb-module']").forEach(el => {
      el.addEventListener("click", () => {
        const mod = el.dataset.module;
        if (mod && MODULE_REGISTRY[mod]) {
          navigateToTab("workbench", { recordHistory: true, subRoute: mod });
        }
      });
    });

    main.querySelectorAll("[data-action='log-send-pchem']").forEach(el => {
      el.addEventListener("click", () => {
        const r = (ensureModulesContainer().lab?.readings || []).find(x => x.id === el.dataset.id && !x.deletedAt);
        if (r) {
          openModuleWithPayload("pchem", "", {
            kind: "reading",
            value: r.value,
            unit: r.unit,
            sampleLabel: r.sampleLabel || r.sessionTag,
            instrumentType: r.instrumentType,
            tempC: r.tempC,
            wavelengthNm: r.wavelengthNm
          });
        }
      });
    });

    main.querySelectorAll("[data-action='open-scan-photo']").forEach(el => {
      el.addEventListener("click", () => {
        if (el.dataset.photoId) openScanPhotoModal(el.dataset.photoId);
      });
    });

    const jPhotoInput = main.querySelector("#journal-photo-input");
    if (jPhotoInput) {
      jPhotoInput.addEventListener("change", async () => {
        const file = jPhotoInput.files?.[0];
        if (!file || !window.StoichD1?.saveScanPhoto) return;
        try {
          const saved = await window.StoichD1.saveScanPhoto({
            targetType: "note",
            targetId: selectedJournalDate,
            source: file,
            caption: `Lab Note · ${selectedJournalDate}`
          });
          await refreshScanPhotosCache(false);
          render();
          showToast(
            saved.remoteStatus === "uploaded"
              ? "Photo compressed & synced to R2"
              : "Photo saved locally (will sync to R2 when configured)"
          );
        } catch (err) {
          showToast(err?.message || "Could not attach photo");
        }
      });
    }

    main.querySelectorAll("[data-action='log-del-reading']").forEach(el => {
      el.addEventListener("click", () => {
        const mods = ensureModulesContainer();
        const now = Date.now();
        mods.lab.readings = (mods.lab.readings || []).map(r =>
          r.id === el.dataset.id ? { ...r, deletedAt: now, updatedAt: now } : r
        );
        saveState();
        render();
      });
    });

    main.querySelectorAll("[data-action='log-insert-md']").forEach(el => {
      el.addEventListener("click", () => {
        const active = (ensureModulesContainer().lab?.readings || []).filter(r => !r.deletedAt);
        if (active.length === 0) return;
        appendToTodayLabNote(formatLabReadingsMdLocal(active));
      });
    });

    main.querySelectorAll("[data-action='log-copy-md']").forEach(el => {
      el.addEventListener("click", () => {
        const active = (ensureModulesContainer().lab?.readings || []).filter(r => !r.deletedAt);
        if (active.length === 0) return;
        const md = formatLabReadingsMdLocal(active);
        navigator.clipboard?.writeText(md).then(() => showToast("Copied Markdown table")).catch(() => showToast("Clipboard unavailable"));
      });
    });

    main.querySelectorAll("[data-action='log-export-csv']").forEach(el => {
      el.addEventListener("click", () => {
        const active = (ensureModulesContainer().lab?.readings || []).filter(r => !r.deletedAt);
        if (active.length === 0) return;
        const csv = formatLabReadingsCsvLocal(active);
        const filename = `stoich-lab-readings-${dateKey()}.csv`;
        const nativeOcr = window.Capacitor?.Plugins?.LabOcr;
        if (nativeOcr && typeof nativeOcr.shareTextFile === "function") {
          nativeOcr.shareTextFile({ filename, mimeType: "text/csv", content: csv }).catch(() => {});
          return;
        }
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`Saved ${filename}`);
      });
    });

    // Quick Start Checklist actions
    main.querySelectorAll("[data-action='qs-open-guide']").forEach(el => {
      el.addEventListener("click", () => openQuickStartGuide(0));
    });
    main.querySelectorAll("[data-action='qs-open-pomodoro']").forEach(el => {
      el.addEventListener("click", () => {
        routinesSubTab = "pomodoro";
        navigateToTab("protocol", { recordHistory: true, subRoute: "timers" });
      });
    });
    main.querySelectorAll("[data-action='qs-focus-habits']").forEach(el => {
      el.addEventListener("click", () => {
        document.getElementById("today-habits-head")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    main.querySelectorAll("[data-action='qs-dismiss']").forEach(el => {
      el.addEventListener("click", () => {
        state.settings.quickStartDismissed = true;
        saveState(state.settings);
        render();
        showToast("Quick Start hidden — reopen anytime in Settings");
      });
    });

    // Habits
    main.querySelectorAll("[data-action='add-habit']").forEach(el => {
      el.addEventListener("click", () => openHabitModal(null));
    });
    main.querySelectorAll("[data-action='edit-habit']").forEach(el => {
      el.addEventListener("click", () => openHabitModal(el.dataset.id));
    });
    main.querySelectorAll("[data-action='toggle-checkin']").forEach(el => {
      el.addEventListener("click", () => {
        const h = state.habits.find(x => x.id === el.dataset.id && !x.deletedAt);
        const day = el.dataset.day;
        if (!h) return;
        if (h.type === "measurable") {
          openMeasureModal(h, day);
          return;
        }
        h.checkins = h.checkins || {};
        if (h.checkins[day]) delete h.checkins[day];
        else h.checkins[day] = 1;
        saveState(h);
        render();
      });
    });

    // To-Dos
    const todoForm = main.querySelector("#todo-add-form");
    if (todoForm) {
      const input = main.querySelector("#todo-input");
      const backdrop = main.querySelector("#todo-input-backdrop");
      const previewBar = main.querySelector("#smart-preview-bar");
      const dueInput = main.querySelector("#todo-due-input");
      const starBtn = main.querySelector("#todo-star-toggle");

      const syncStarBtnUI = () => {
        if (!starBtn) return;
        starBtn.dataset.starred = todoDraft.starred ? "1" : "0";
        starBtn.innerHTML = `${todoDraft.starred ? iconSvg("starSolid") : iconSvg("starOutline")}<span>Priority</span>`;
        starBtn.classList.toggle("is-starred", Boolean(todoDraft.starred));
      };

      const syncBackdropScroll = () => {
        if (!input || !backdrop) return;
        backdrop.scrollLeft = input.scrollLeft;
      };

      const updateSmartUI = () => {
        const rawText = input ? input.value : todoDraft.text;
        const parsed = parseSmartTaskSafe(rawText);
        const scheduleKey = getSmartScheduleKey(parsed);

        // If the user changed the schedule tokens or cleared text, re-enable smart schedule detection
        if (!scheduleKey || scheduleKey !== todoDraft.ignoredScheduleKey) {
          todoDraft.ignoreParsedSchedule = false;
          todoDraft.ignoredScheduleKey = "";
        }

        const ignoreSchedule = Boolean(todoDraft.ignoreParsedSchedule);
        const activeTokens = ignoreSchedule
          ? parsed.tokens.filter(tok => tok.type === "tag" || tok.type === "priority")
          : parsed.tokens;

        if (backdrop) {
          backdrop.innerHTML = renderHighlightedInputHtml(rawText, activeTokens);
          syncBackdropScroll();
          requestAnimationFrame(syncBackdropScroll);
        }

        if (previewBar) {
          const html = renderSmartPreviewHtml(parsed, ignoreSchedule);
          previewBar.innerHTML = html;
          previewBar.classList.toggle("hidden", !html);
          const clearBtn = previewBar.querySelector("[data-action='clear-smart-reminder']");
          if (clearBtn) {
            clearBtn.addEventListener("click", () => {
              todoDraft.ignoreParsedSchedule = true;
              todoDraft.ignoredScheduleKey = scheduleKey;
              updateSmartUI();
              if (input) input.focus();
            });
          }
        }
      };

      if (input) {
        input.addEventListener("input", () => {
          todoDraft.text = input.value;
          updateSmartUI();
        });
        input.addEventListener("scroll", syncBackdropScroll, { passive: true });
        input.addEventListener("keyup", syncBackdropScroll, { passive: true });
        input.addEventListener("click", syncBackdropScroll, { passive: true });
        input.addEventListener("select", syncBackdropScroll, { passive: true });
        input.addEventListener("focus", () => {
          syncBackdropScroll();
          requestAnimationFrame(syncBackdropScroll);
        });
        updateSmartUI();
      }
      if (dueInput) {
        const onDueChange = () => {
          todoDraft.due = dueInput.value || "";
        };
        dueInput.addEventListener("input", onDueChange);
        dueInput.addEventListener("change", onDueChange);
      }
      if (starBtn) {
        starBtn.addEventListener("click", () => {
          todoDraft.starred = !todoDraft.starred;
          syncStarBtnUI();
        });
      }
      todoForm.addEventListener("submit", e => {
        e.preventDefault();
        const rawText = (input ? input.value : todoDraft.text).trim();
        if (!rawText) return;

        const nowDate = new Date();
        const parsed = parseSmartTaskSafe(rawText, nowDate);
        const scheduleKey = getSmartScheduleKey(parsed);
        const ignoreSchedule = Boolean(todoDraft.ignoreParsedSchedule && scheduleKey && scheduleKey === todoDraft.ignoredScheduleKey);

        const manualDue = (dueInput ? dueInput.value : todoDraft.due) || "";
        const useParsedSchedule = Boolean(!ignoreSchedule && parsed.dueDate);

        let due = manualDue;
        let dueDateIso = null;
        let hasReminder = false;

        if (useParsedSchedule && parsed.dueDate) {
          dueDateIso = parsed.dueDate.toISOString();
          due = dateKey(parsed.dueDate);
          hasReminder = Boolean(parsed.hasExplicitTime && parsed.dueDate.getTime() > nowDate.getTime());
        } else if (manualDue) {
          due = manualDue;
        }

        let finalTitle = rawText;
        if (!ignoreSchedule) {
          finalTitle = parsed.cleanTitle || rawText;
        } else if (parsed.tags.length > 0) {
          // Only strip #tag/!priority tokens when the user explicitly cleared the detected schedule
          let stripped = rawText;
          const tagTokens = parsed.tokens
            .filter(tok => tok.type === "tag" || tok.type === "priority")
            .sort((a, b) => b.start - a.start);
          for (const tok of tagTokens) {
            stripped = stripped.slice(0, tok.start) + " " + stripped.slice(tok.end);
          }
          finalTitle = stripped.replace(/\s+/g, " ").trim() || rawText;
        }

        const id = uid("td");
        const notificationId = hasReminder ? computeTodoNotificationId(id) : null;
        const starred = Boolean(todoDraft.starred || parsed.priority);
        const now = nowDate.getTime();

        state.todos.unshift({
          id,
          text: finalTitle,
          completed: false,
          completedAt: null,
          starred,
          due,
          dueDate: dueDateIso,
          hasReminder,
          notificationId,
          tags: Array.isArray(parsed.tags) ? parsed.tags : [],
          createdAt: now,
          updatedAt: now,
          deletedAt: null
        });

        todoDraft.text = "";
        todoDraft.due = "";
        todoDraft.starred = false;
        todoDraft.ignoreParsedSchedule = false;
        todoDraft.ignoredScheduleKey = "";
        if (input) input.value = "";
        if (dueInput) dueInput.value = "";
        syncStarBtnUI();
        updateSmartUI();

        if (hasReminder) {
          ensureTaskNotificationPermission();
        }

        saveState();
        if (!renderTodosList()) render();

        if (hasReminder && parsed.dueDate) {
          showToast(`Reminder set · ${formatTodoSchedule(parsed.dueDate, true, nowDate)}`);
        }
      });
    }
    const todoListContainer = main.querySelector("#todo-list-container");
    if (todoListContainer) {
      bindTodoListEvents(todoListContainer);
    }

    // Routines & Pomodoro
    main.querySelectorAll("[data-action='set-routines-subtab']").forEach(el => {
      el.addEventListener("click", () => {
        routinesSubTab = el.dataset.subtab === "routines" ? "routines" : "pomodoro";
        render();
      });
    });
    if (currentTab === "protocol" && protocolSubTab === "timers" && routinesSubTab === "pomodoro" && window.ColdStartPomodoro) {
      window.ColdStartPomodoro.bindEvents(main);
    }
    main.querySelectorAll("[data-action='add-routine']").forEach(el => {
      el.addEventListener("click", () => openRoutineModal(null));
    });
    main.querySelectorAll("[data-action='edit-routine']").forEach(el => {
      el.addEventListener("click", () => openRoutineModal(el.dataset.id));
    });
    main.querySelectorAll("[data-action='play-routine']").forEach(el => {
      el.addEventListener("click", () => openRoutinePlayer(el.dataset.id));
    });

    // Journal
    const strip = main.querySelector("#journal-date-strip");
    if (strip) strip.scrollLeft = strip.scrollWidth;

    main.querySelectorAll("[data-action='select-journal-date']").forEach(el => {
      el.addEventListener("click", () => {
        selectedJournalDate = el.dataset.day;
        render();
      });
    });
    main.querySelectorAll("[data-action='set-mood']").forEach(el => {
      el.addEventListener("click", () => {
        const cur = state.journal[selectedJournalDate] || { mood: "", win: "", grateful: "", focus: "", note: "" };
        cur.mood = cur.mood === el.dataset.mood ? "" : el.dataset.mood;
        state.journal[selectedJournalDate] = cur;
        saveState(cur);
        render();
      });
    });
    const renderJournalActionChips = () => {
      const slot = document.getElementById("journal-action-chips");
      if (!slot || !window.StoichNoteActions) return;
      const cur = state.journal[selectedJournalDate] || {};
      const combined = [cur.win, cur.grateful, cur.focus, cur.note].filter(Boolean).join("\n");
      const chips = window.StoichNoteActions.detectNoteActions(combined);
      if (!chips.length) {
        slot.innerHTML = "";
        return;
      }
      slot.innerHTML = chips.map((c, idx) =>
        `<button type="button" class="btn-ghost btn-sm" data-note-chip="${idx}" style="font-size:11.5px;border-color:var(--border-strong);color:var(--accent)">${esc(c.label)}</button>`
      ).join("");
      slot.querySelectorAll("[data-note-chip]").forEach(btn => {
        btn.addEventListener("click", () => {
          const chip = chips[Number(btn.dataset.noteChip)];
          if (!chip) return;
          if (chip.target === "timer") {
            startLabTimer(chip.payload);
          } else if (chip.target === "pchem" || chip.target === "orgo") {
            openModuleWithPayload(chip.target, chip.subRoute || "", chip.payload);
          }
        });
      });
    };

    let noteChipTimer = null;
    renderJournalActionChips();

    main.querySelectorAll("[data-jfield]").forEach(el => {
      el.addEventListener("input", () => {
        const cur = state.journal[selectedJournalDate] || { mood: "", win: "", grateful: "", focus: "", note: "" };
        cur[el.dataset.jfield] = el.value;
        state.journal[selectedJournalDate] = cur;
        saveState(cur);
        const words = [cur.win, cur.grateful, cur.focus, cur.note].join(" ").trim().split(/\s+/).filter(Boolean).length;
        const wc = document.getElementById("journal-word-count");
        if (wc) wc.textContent = `${words} ${words === 1 ? "word" : "words"}`;
        if (noteChipTimer) clearTimeout(noteChipTimer);
        noteChipTimer = setTimeout(renderJournalActionChips, 250);
      });
    });

    // Score Chart Day Selection
    main.querySelectorAll("[data-action='select-score-day']").forEach(el => {
      el.addEventListener("click", () => {
        selectedScoreDay = el.dataset.day;
        render();
      });
    });
  }

  function openTodoModal(todoId) {
    const t = state.todos.find(x => x.id === todoId && !x.deletedAt);
    if (!t) return;

    const existingDt = t.dueDate && Number.isFinite(Date.parse(t.dueDate)) ? new Date(Date.parse(t.dueDate)) : null;
    const dueVal = t.due || (existingDt ? dateKey(existingDt) : "");
    const timeVal = existingDt && t.hasReminder
      ? `${String(existingDt.getHours()).padStart(2, "0")}:${String(existingDt.getMinutes()).padStart(2, "0")}`
      : "";
    const tagsVal = Array.isArray(t.tags) ? t.tags.join(" ") : "";

    openModal(`
      <div class="modal-head">
        <h3 class="modal-title">Edit task</h3>
        <button type="button" class="icon-btn icon-btn--sm" data-action="close-modal" aria-label="Close">${iconSvg("x")}</button>
      </div>
      <form id="todo-edit-form">
        <div class="field">
          <label for="te-text">Task</label>
          <input id="te-text" class="input" type="text" required maxlength="300" value="${esc(t.text)}" />
        </div>
        <div class="todo-modal-grid">
          <div class="field">
            <label for="te-due">Date</label>
            <input id="te-due" class="input" type="date" value="${esc(dueVal)}" />
          </div>
          <div class="field">
            <label for="te-time">Reminder Time</label>
            <input id="te-time" class="input" type="time" value="${esc(timeVal)}" />
          </div>
        </div>
        <div class="field">
          <label for="te-tags">Tags (space-separated, e.g. #chem !urgent)</label>
          <input id="te-tags" class="input" type="text" placeholder="#chem #school" value="${esc(tagsVal)}" />
        </div>
        <label class="todo-modal-toggle">
          <input id="te-starred" type="checkbox" ${t.starred ? "checked" : ""} />
          <span>High priority</span>
        </label>
        <div class="modal-actions" style="display:flex;gap:8px;margin-top:14px">
          <button type="button" class="btn-danger btn-sm" id="te-delete">Delete</button>
          <div style="flex:1"></div>
          <button type="button" class="btn-ghost btn-sm" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn-gold btn-sm">Save</button>
        </div>
      </form>
    `);

    const form = document.getElementById("todo-edit-form");
    const delBtn = document.getElementById("te-delete");
    if (delBtn) {
      delBtn.addEventListener("click", () => {
        const now = Date.now();
        t.deletedAt = now;
        t.updatedAt = now;
        cancelTodoNotification(t);
        saveState();
        closeModal();
        if (!renderTodosList()) render();
        showToast("To-do deleted");
      });
    }
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        const nextText = (document.getElementById("te-text")?.value || "").trim();
        if (!nextText) return;
        const nextDue = (document.getElementById("te-due")?.value || "").trim();
        const nextTime = (document.getElementById("te-time")?.value || "").trim();
        const nextTagsRaw = (document.getElementById("te-tags")?.value || "").trim();
        const nextStarred = Boolean(document.getElementById("te-starred")?.checked);

        const nextTags = nextTagsRaw
          ? Array.from(
              new Set(
                nextTagsRaw
                  .split(/\s+/)
                  .map(s => s.trim().toLowerCase())
                  .filter(Boolean)
                  .map(s => (s.startsWith("#") || s.startsWith("!") ? s : `#${s}`))
              )
            ).slice(0, 12)
          : [];

        let nextDueDateIso = null;
        let nextHasReminder = false;
        let finalDue = nextDue;

        if (nextTime) {
          const [hh, mm] = nextTime.split(":").map(Number);
          const baseKey = nextDue || dateKey();
          const [y, m, d] = baseKey.split("-").map(Number);
          if (Number.isFinite(hh) && Number.isFinite(mm) && Number.isFinite(y)) {
            const dt = new Date(y, m - 1, d, hh, mm, 0, 0);
            if (!nextDue && dt.getTime() <= Date.now()) {
              dt.setDate(dt.getDate() + 1);
            }
            nextDueDateIso = dt.toISOString();
            finalDue = dateKey(dt);
            nextHasReminder = true;
          }
        } else if (nextDue) {
          const [y, m, d] = nextDue.split("-").map(Number);
          if (Number.isFinite(y)) {
            nextDueDateIso = new Date(y, m - 1, d, 0, 0, 0, 0).toISOString();
          }
        }

        const prevNotifId = t.notificationId;
        t.text = nextText;
        t.due = finalDue;
        t.dueDate = nextDueDateIso;
        t.hasReminder = nextHasReminder;
        t.notificationId = nextHasReminder ? (prevNotifId || computeTodoNotificationId(t.id)) : null;
        t.tags = nextTags;
        t.starred = nextStarred;
        t.updatedAt = Date.now();

        if (!nextHasReminder && prevNotifId) {
          cancelTodoNotification({ id: t.id, notificationId: prevNotifId });
        } else if (nextHasReminder) {
          ensureTaskNotificationPermission();
        }

        saveState();
        closeModal();
        if (!renderTodosList()) render();
        showToast(nextHasReminder ? "Task and reminder updated" : "Task updated");
      });
    }
  }

  function bindTodoListEvents(container) {
    if (!container) return;
    container.querySelectorAll("[data-action='edit-todo']").forEach(el => {
      el.addEventListener("click", () => openTodoModal(el.dataset.id));
      el.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTodoModal(el.dataset.id);
        }
      });
    });
    container.querySelectorAll("[data-action='toggle-todo']").forEach(el => {
      el.addEventListener("click", () => {
        const t = state.todos.find(x => x.id === el.dataset.id && !x.deletedAt);
        if (!t) return;
        const now = Date.now();
        t.completed = !t.completed;
        t.completedAt = t.completed ? now : null;
        t.updatedAt = now;
        if (t.completed) {
          cancelTodoNotification(t);
        }
        saveState();
        if (!renderTodosList()) render();
      });
    });
    container.querySelectorAll("[data-action='star-todo']").forEach(el => {
      el.addEventListener("click", () => {
        const t = state.todos.find(x => x.id === el.dataset.id && !x.deletedAt);
        if (!t) return;
        t.starred = !t.starred;
        saveState(t);
        if (!renderTodosList()) render();
      });
    });
    container.querySelectorAll("[data-action='delete-todo']").forEach(el => {
      el.addEventListener("click", () => {
        const t = state.todos.find(x => x.id === el.dataset.id && !x.deletedAt);
        if (!t) return;
        const now = Date.now();
        t.deletedAt = now;
        t.updatedAt = now;
        cancelTodoNotification(t);
        saveState();
        if (!renderTodosList()) render();
      });
    });
    container.querySelectorAll("[data-action='toggle-done-todos']").forEach(el => {
      el.addEventListener("click", () => {
        showCompletedTodos = !showCompletedTodos;
        if (!renderTodosList()) render();
      });
    });
    container.querySelectorAll("[data-action='clear-done-todos']").forEach(el => {
      el.addEventListener("click", () => {
        const now = Date.now();
        let changed = false;
        state.todos.forEach(t => {
          if (!t.deletedAt && t.completed) {
            t.deletedAt = now;
            t.updatedAt = now;
            cancelTodoNotification(t);
            changed = true;
          }
        });
        if (changed) {
          saveState();
          if (!renderTodosList()) render();
          showToast("Completed to-dos cleared");
        }
      });
    });
  }

  /* -------------------- Service Worker & Sync Exports -------------------- */
  function registerServiceWorker() {
    if (isCapacitorNative()) return;
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      const register = () => {
        navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).catch(() => {});
      };
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register);
    }
  }

  window.mergeStates = mergeStates;
  window.ColdStartSync = {
    SCHEMA_VERSION,
    migrateState,
    mergeStates
  };
  window.openQuickStartGuide = openQuickStartGuide;
  window.openAuthScreen = openAuthScreen;
  const tabHistory = [];

  function navigateToTab(nextTab, { recordHistory = true, subRoute = "" } = {}) {
    if (!nextTab) return;
    if (recordHistory && currentTab && (currentTab !== nextTab || (nextTab === "workbench" && workbenchModule !== subRoute))) {
      tabHistory.push({ tab: currentTab, workbenchModule, protocolSubTab, logSubTab });
      if (tabHistory.length > 20) tabHistory.shift();
    }
    currentTab = nextTab;
    if (nextTab === "workbench") {
      workbenchModule = ["pchem", "orgo", "lab-scan"].includes(subRoute) ? subRoute : "";
    } else if (nextTab === "protocol" && ["habits", "tasks", "timers"].includes(subRoute)) {
      protocolSubTab = subRoute;
    } else if (nextTab === "log" && ["notes", "readings", "score"].includes(subRoute)) {
      logSubTab = subRoute;
    }
    syncHashForCurrentTab(subRoute);
    render();
    document.getElementById("main-content")?.scrollTo(0, 0);
    document.getElementById("workbench-module-host")?.scrollTo(0, 0);
  }

  function handleBackButton() {
    if (isNavSwitcherOpen()) {
      closeNavSwitcher();
      return true;
    }
    const authRoot = document.getElementById("auth-root");
    if (authRoot && !authRoot.classList.contains("hidden")) {
      closeAuthScreen();
      return true;
    }
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot && !modalRoot.classList.contains("hidden")) {
      closeModal();
      return true;
    }
    if (currentTab === "workbench" && workbenchModule) {
      unmountActiveWorkbenchModule();
      workbenchModule = "";
      syncHashForCurrentTab();
      render();
      return true;
    }
    if (tabHistory.length > 0) {
      const prev = tabHistory.pop();
      if (typeof prev === "string") {
        navigateToTab(prev, { recordHistory: false });
      } else if (prev && prev.tab) {
        protocolSubTab = prev.protocolSubTab || protocolSubTab;
        logSubTab = prev.logSubTab || logSubTab;
        navigateToTab(prev.tab, { recordHistory: false, subRoute: prev.tab === "workbench" ? prev.workbenchModule : "" });
      }
      return true;
    }
    if (currentTab !== "workbench") {
      navigateToTab("workbench", { recordHistory: false });
      return true;
    }
    return false;
  }

  window.StoichApp = {
    handleBackButton,
    navigateToTab
  };

  window.ColdStartApp = {
    handleBackButton,
    checkNativeLaunch: () => {
      if (window.ColdStartPomodoro && typeof window.ColdStartPomodoro.checkNativeLaunch === "function") {
        return window.ColdStartPomodoro.checkNativeLaunch();
      }
      return false;
    }
  };

  /* -------------------- Hold-to-Switch Floating Quick Switcher -------------------- */
  const HOLD_DURATION_MS = 340;
  const NAV_SWITCHER_MENUS = {
    workbench: {
      heading: "Switch Workbench Tool",
      items: [
        { subRoute: "pchem", label: "Physical Chemistry", meta: "PChem" },
        { subRoute: "orgo", label: "Organic Mechanisms", meta: "Orgo SVG" },
        { subRoute: "lab-scan", label: "Lab Reading Scanner", meta: "OCR" },
        { subRoute: "", label: "Workbench Hub", meta: "All" }
      ],
      isActive: sub => currentTab === "workbench" && workbenchModule === sub
    },
    protocol: {
      heading: "Switch Protocol View",
      items: [
        { subRoute: "habits", label: "Habits", meta: "Daily" },
        { subRoute: "tasks", label: "Tasks", meta: "To-Dos" },
        { subRoute: "timers", label: "Timers", meta: "Focus" }
      ],
      isActive: sub => currentTab === "protocol" && protocolSubTab === sub
    },
    log: {
      heading: "Switch Log View",
      items: [
        { subRoute: "notes", label: "Lab Notes", meta: "Journal" },
        { subRoute: "readings", label: "Lab Readings", meta: "Stats" },
        { subRoute: "score", label: "Score", meta: "Trend" }
      ],
      isActive: sub => currentTab === "log" && logSubTab === sub
    }
  };

  function isNavSwitcherOpen() {
    const pop = document.getElementById("nav-switcher-popover");
    return Boolean(pop && !pop.classList.contains("hidden"));
  }

  function closeNavSwitcher() {
    const pop = document.getElementById("nav-switcher-popover");
    const backdrop = document.getElementById("nav-switcher-backdrop");
    if (pop) {
      pop.classList.add("hidden");
      pop.innerHTML = "";
    }
    if (backdrop) backdrop.classList.add("hidden");
  }

  function openNavSwitcher(tabId, anchorEl) {
    const cfg = NAV_SWITCHER_MENUS[tabId];
    const pop = document.getElementById("nav-switcher-popover");
    const backdrop = document.getElementById("nav-switcher-backdrop");
    if (!cfg || !pop || !backdrop || !anchorEl) return;

    pop.innerHTML = `
      <div class="nav-switcher-head">${esc(cfg.heading)}</div>
      ${cfg.items.map(item => {
        const active = cfg.isActive(item.subRoute);
        return `
          <button type="button" role="menuitem" class="nav-switcher-opt ${active ? "active" : ""}" data-sw-tab="${esc(tabId)}" data-sw-sub="${esc(item.subRoute)}">
            <span>${esc(item.label)}</span>
            <span class="nav-switcher-opt-meta">${active ? "● Active" : esc(item.meta)}</span>
          </button>
        `;
      }).join("")}
    `;

    backdrop.classList.remove("hidden");
    pop.classList.remove("hidden");

    const rect = anchorEl.getBoundingClientRect();
    const isDesktopSidebar = window.innerWidth >= 840;
    const popW = pop.offsetWidth || 224;
    const popH = pop.offsetHeight || 180;

    if (isDesktopSidebar) {
      const left = Math.min(window.innerWidth - popW - 12, rect.right + 10);
      const top = Math.max(12, Math.min(window.innerHeight - popH - 12, rect.top));
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
      pop.style.bottom = "auto";
    } else {
      const centerX = rect.left + rect.width / 2;
      const left = Math.max(10, Math.min(window.innerWidth - popW - 10, centerX - popW / 2));
      const bottom = Math.max(70, window.innerHeight - rect.top + 10);
      pop.style.left = `${left}px`;
      pop.style.bottom = `${bottom}px`;
      pop.style.top = "auto";
    }

    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try { navigator.vibrate(12); } catch (_) {}
    }

    pop.querySelectorAll("[data-sw-tab]").forEach(optBtn => {
      optBtn.addEventListener("click", () => {
        const t = optBtn.dataset.swTab;
        const sub = optBtn.dataset.swSub || "";
        closeNavSwitcher();
        navigateToTab(t, { recordHistory: true, subRoute: sub });
      });
    });
  }

  document.getElementById("nav-switcher-backdrop")?.addEventListener("click", closeNavSwitcher);

  /* -------------------- Global Listeners & Boot -------------------- */
  document.querySelectorAll(".nav-item").forEach(btn => {
    const tabId = btn.dataset.tab;
    const hasHoldMenu = Boolean(NAV_SWITCHER_MENUS[tabId]);
    let holdTimer = null;
    let holdTriggered = false;
    let startX = 0;
    let startY = 0;

    const cancelHold = () => {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      btn.classList.remove("is-holding");
    };

    if (hasHoldMenu) {
      btn.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        holdTriggered = false;
        startX = e.clientX;
        startY = e.clientY;
        btn.classList.add("is-holding");
        holdTimer = setTimeout(() => {
          holdTimer = null;
          holdTriggered = true;
          btn.classList.remove("is-holding");
          openNavSwitcher(tabId, btn);
        }, HOLD_DURATION_MS);
      });

      btn.addEventListener("pointermove", e => {
        if (!holdTimer) return;
        if (Math.hypot(e.clientX - startX, e.clientY - startY) > 12) {
          cancelHold();
        }
      });

      btn.addEventListener("pointerup", cancelHold);
      btn.addEventListener("pointercancel", cancelHold);
      btn.addEventListener("pointerleave", cancelHold);

      btn.addEventListener("contextmenu", e => {
        e.preventDefault();
        cancelHold();
        openNavSwitcher(tabId, btn);
      });
    }

    btn.addEventListener("click", e => {
      if (holdTriggered) {
        holdTriggered = false;
        e.preventDefault();
        return;
      }
      closeNavSwitcher();
      navigateToTab(tabId, { recordHistory: true });
    });
  });

  if (window.Capacitor?.Plugins?.App && typeof window.Capacitor.Plugins.App.addListener === "function") {
    window.Capacitor.Plugins.App.addListener("backButton", () => {
      if (!handleBackButton()) {
        if (typeof window.Capacitor.Plugins.App.minimizeApp === "function") {
          window.Capacitor.Plugins.App.minimizeApp();
        } else if (typeof window.Capacitor.Plugins.App.exitApp === "function") {
          window.Capacitor.Plugins.App.exitApp();
        }
      }
    });
  }

  window.addEventListener("hashchange", () => {
    const raw = String(location.hash || "").toLowerCase();
    if (raw === "#home") {
      showLandingView();
      return;
    }
    const parsed = parseAppHash(raw);
    if (!parsed) return;
    if (landingVisible) {
      const landing = document.getElementById("landing-view");
      if (landing) landing.classList.add("hidden");
      landingVisible = false;
    }
    navigateToTab(parsed.tab, { recordHistory: false, subRoute: parsed.subRoute });
  });

  document.getElementById("btn-settings").addEventListener("click", openSettingsModal);
  const syncPill = document.getElementById("sync-status-pill");
  if (syncPill) {
    syncPill.addEventListener("click", () => {
      if (window.ColdStartCloud?.isSignedIn()) openSettingsModal();
      else openAuthScreen("signin");
    });
  }

  let disposeNotifications = null;
  if (window.ColdStartNotifications && typeof window.ColdStartNotifications.initialize === "function") {
    window.ColdStartNotifications.initialize({
      getTasks: () => state.todos || [],
      markTaskDone: markTaskDoneFromNotification,
      snoozeTask: snoozeTaskFromNotification,
      syncFromNativeStorage: syncStateFromNativeStorage,
      onToast: showToast,
      onPlayChime: () => playChime("step"),
      onOpenTodos: todoId => {
        navigateToTab("protocol", { recordHistory: false, subRoute: "tasks" });
        if (todoId) {
          const item = state.todos.find(x => x.id === todoId && !x.deletedAt);
          if (item) showToast(`Reminder: ${item.text}`);
        }
      }
    }).then(cleanup => {
      disposeNotifications = cleanup;
      window.ColdStartNotifications.checkDueWebReminders();
    }).catch(() => {});

    window.addEventListener("pagehide", () => {
      if (typeof disposeNotifications === "function") {
        disposeNotifications();
        disposeNotifications = null;
      }
    });

    // Handle URL-based notification action when PWA was cold-opened from an action button
    try {
      const urlParams = new URLSearchParams(window.location.search || "");
      const urlTodoAction = urlParams.get("todoAction");
      const urlTodoId = urlParams.get("todoId");
      if (urlTodoAction && urlTodoId) {
        window.ColdStartNotifications.handleActionPerformed({
          actionId: urlTodoAction,
          taskId: urlTodoId
        });
      }
    } catch (_) {}

    // Request runtime notification permission cleanly on native Android/iOS startup
    if (window.ColdStartNotifications.isNativePlatform && window.ColdStartNotifications.isNativePlatform()) {
      ensureTaskNotificationPermission();
    }
  }

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (isNavSwitcherOpen()) {
        closeNavSwitcher();
        return;
      }
      const authRoot = document.getElementById("auth-root");
      if (authRoot && !authRoot.classList.contains("hidden")) {
        closeAuthScreen();
      }
    }
  });

  document.getElementById("modal-root").addEventListener("click", e => {
    if (e.target.id === "modal-root" || e.target.closest("[data-action='close-modal']")) {
      if (quickStartModalActive) {
        quickStartModalActive = false;
        markOnboardingDone();
      }
      closeModal();
    }
  });

  const mainContentEl = document.getElementById("main-content");
  if (mainContentEl) {
    mainContentEl.addEventListener("focusout", () => {
      if (!pendingSyncRender) return;
      setTimeout(() => {
        if (!pendingSyncRender) return;
        if (hasFocusedMainInput()) return;
        pendingSyncRender = false;
        handleSyncedStateMerge();
      }, 0);
    });
  }

  if (window.ColdStartCloud && typeof window.ColdStartCloud.configureApp === "function") {
    window.ColdStartCloud.onStatusChange(updateSyncStatusUI);
    window.ColdStartCloud.configureApp({
      getState: () => state,
      saveState,
      mergeStates,
      onStateMerged: () => {
        handleSyncedStateMerge();
      },
      onPasswordRecovery: () => {
        openAuthScreen("recovery");
      }
    });
    updateSyncStatusUI(window.ColdStartCloud.getStatus());
  }

  if (window.StoichD1 && typeof window.StoichD1.configureApp === "function") {
    window.StoichD1.onStatusChange(updateD1SyncUI);
    if (typeof window.StoichD1.onPhotosChange === "function") {
      window.StoichD1.onPhotosChange(() => refreshScanPhotosCache(true));
    }
    window.StoichD1.configureApp({
      getState: () => state,
      saveState,
      mergeStates,
      getUserId: () => window.ColdStartCloud?.getSession?.()?.user?.id || "",
      onStateMerged: () => {
        handleSyncedStateMerge();
      }
    });
    updateD1SyncUI(window.StoichD1.getStatus());
    refreshScanPhotosCache(true);
  }

  if (window.ColdStartPomodoro && typeof window.ColdStartPomodoro.configure === "function") {
    window.ColdStartPomodoro.configure({
      getSettings: () => state.settings.pomodoro,
      isSoundEnabled: () => state.settings.soundEnabled,
      savePomodoroSettings: next => {
        state.settings.pomodoro = next;
        saveState(state.settings);
      },
      getReminders: () => activeReminders(),
      getHabits: () => activeHabits(),
      saveReminder: data => {
        state.reminders = state.reminders || [];
        const now = Date.now();
        const existing = data.id ? state.reminders.find(r => r.id === data.id && !r.deletedAt) : null;
        if (existing) {
          Object.assign(existing, {
            task: data.task,
            durationMin: data.durationMin,
            time: data.time,
            days: data.days,
            enabled: Boolean(data.enabled),
            updatedAt: now
          });
        } else {
          state.reminders.push({
            id: uid("rem"),
            task: data.task,
            durationMin: data.durationMin,
            time: data.time,
            days: data.days,
            enabled: Boolean(data.enabled),
            updatedAt: now,
            deletedAt: null
          });
        }
        saveState();
      },
      toggleReminder: id => {
        const rem = (state.reminders || []).find(r => r.id === id && !r.deletedAt);
        if (!rem) return null;
        rem.enabled = !rem.enabled;
        saveState(rem);
        return rem;
      },
      deleteReminder: id => {
        const rem = (state.reminders || []).find(r => r.id === id && !r.deletedAt);
        if (!rem) return false;
        const now = Date.now();
        rem.deletedAt = now;
        rem.updatedAt = now;
        saveState();
        return true;
      },
      openModal,
      closeModal,
      showToast,
      onViewUpdate: () => {
        if (currentTab === "protocol" && protocolSubTab === "timers" && routinesSubTab === "pomodoro") render();
      },
      onOpenPomodoro: () => {
        routinesSubTab = "pomodoro";
        navigateToTab("protocol", { recordHistory: false, subRoute: "timers" });
      },
      onOpenTodos: todoId => {
        navigateToTab("protocol", { recordHistory: false, subRoute: "tasks" });
        if (todoId) {
          const item = state.todos.find(x => x.id === todoId && !x.deletedAt);
          if (item) {
            showToast(`Reminder: ${item.text}`);
          }
        }
      }
    });
  }

  registerServiceWorker();

  document.querySelectorAll("[data-lp-action]").forEach(el => {
    el.addEventListener("click", e => {
      const action = el.dataset.lpAction;
      if (action === "open-app") {
        if (location.hash === "#home") {
          try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {}
        }
        enterWebApp({ triggerOnboarding: true });
      } else if (action === "signin") {
        openAuthScreen("signin", { returnTo: "landing" });
      } else if (action === "signup") {
        openAuthScreen("signup", { returnTo: "landing" });
      } else if (action === "scroll-top") {
        e.preventDefault();
        const lv = document.getElementById("landing-view");
        if (lv) lv.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  const topbarBrand = document.getElementById("topbar-brand");
  if (topbarBrand && !isNativeOrStandalone()) {
    topbarBrand.style.cursor = "pointer";
    topbarBrand.title = "Stoich Home";
    topbarBrand.addEventListener("click", showLandingView);
  }

  const initialHash = String(location.hash || "").toLowerCase();
  const hasSupabaseHash = /access_token=|error=/.test(initialHash);
  const parsedInitHash = parseAppHash(initialHash);
  if (parsedInitHash) {
    currentTab = parsedInitHash.tab;
    if (parsedInitHash.tab === "workbench") {
      workbenchModule = parsedInitHash.subRoute;
    } else if (parsedInitHash.tab === "protocol" && parsedInitHash.subRoute) {
      protocolSubTab = parsedInitHash.subRoute;
    } else if (parsedInitHash.tab === "log" && parsedInitHash.subRoute) {
      logSubTab = parsedInitHash.subRoute;
    }
  }
  const alreadySignedIn = Boolean(window.ColdStartCloud?.isSignedIn());

  if (isNativeOrStandalone() || hasSupabaseHash || initialHash === "#app" || Boolean(parsedInitHash) || (alreadySignedIn && initialHash !== "#home")) {
    enterWebApp({ triggerOnboarding: true });
  } else {
    render();
    showLandingView();
    if (initialHash === "#login" || initialHash === "#signin") {
      openAuthScreen("signin", { returnTo: "landing" });
    } else if (initialHash === "#signup") {
      openAuthScreen("signup", { returnTo: "landing" });
    }
  }
})();
