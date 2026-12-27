(() => {
  "use strict";

  /* -------------------- Cloudflare D1 + R2 Sync Client -------------------- */
  const DEFAULT_D1_BASE_URL = "https://stoich-backend.thebillybats1.workers.dev";
  const DEFAULT_USER_ID = "demo-user";
  const CFG_STORAGE_KEY = "stoich_d1_cfg";
  const META_STORAGE_KEY = "stoich_d1_meta";
  const REFS_STORAGE_KEY = "stoich_d1_refs";
  const PHOTO_MAX_DIM = 960;
  const PHOTO_THUMB_DIM = 160;
  const PHOTO_QUALITY = 0.72;
  const DEBOUNCE_MS = 2500;
  const VISIBILITY_COOLDOWN_MS = 30_000;
  const JSON_TIMEOUT_MS = 15_000;
  const UPLOAD_TIMEOUT_MS = 30_000;
  const PULL_LIMIT = 50;
  const PUSH_BATCH_SIZE = 50;
  const USER_ID_PATTERN = /^[A-Za-z0-9._:-]{1,64}$/;

  let appHooks = {
    getState: null,
    saveState: null,
    mergeStates: null,
    onStateMerged: null,
    onConflictMerged: null,
    getUserId: null
  };

  let status = typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "idle";
  let errorMessage = "";
  let lastPhotoError = "";
  let r2Available = null; // null = unknown, true = active, false = unbound/503
  let lastSyncCompletedAt = 0;
  let debounceTimer = null;
  let syncInFlight = null;
  let syncPendingAfterFlight = false;
  let lastKnownVaultStats = { total: 0, synced: 0, pending: 0, pendingDeletes: 0, failed: 0, totalBytes: 0 };
  const listeners = new Set();
  const photoListeners = new Set();

  function getContract() {
    if (typeof window !== "undefined" && window.StoichContract) return window.StoichContract;
    throw new Error("StoichContract is not loaded");
  }

  function getIdb() {
    if (typeof window !== "undefined" && window.StoichIDB) return window.StoichIDB;
    throw new Error("StoichIDB is not loaded");
  }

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

  function isPlainObject(val) {
    return Boolean(val && typeof val === "object" && !Array.isArray(val));
  }

  function posInt(value) {
    const n = Math.round(Number(value));
    return Number.isFinite(n) && n > 0 ? n : 0;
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
    lastPhotoError = "";
    r2Available = null;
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
      lastPhotoError,
      r2Available,
      vaultStats: { ...lastKnownVaultStats },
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

  function emitPhotosChange() {
    photoListeners.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
  }

  function onPhotosChange(fn) {
    if (typeof fn !== "function") return () => {};
    photoListeners.add(fn);
    return () => photoListeners.delete(fn);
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

  /* -------------------- HTTP Client with Timeouts -------------------- */
  function createTimeoutSignal(ms) {
    if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
      return { signal: AbortSignal.timeout(ms), cleanup: () => {} };
    }
    if (typeof AbortController !== "undefined") {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), ms);
      return { signal: ac.signal, cleanup: () => clearTimeout(t) };
    }
    return { signal: undefined, cleanup: () => {} };
  }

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
    const headers = { ...(options.headers || {}) };
    if (cfg.apiKey) headers["X-API-Key"] = cfg.apiKey;
    const uid = options.userId || resolveEffectiveUserId(cfg);
    if (uid) headers["X-User-Id"] = uid;
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    if (options.body && !isFormData && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const timeoutMs = options.timeoutMs || (isFormData ? UPLOAD_TIMEOUT_MS : JSON_TIMEOUT_MS);
    const { signal, cleanup } = createTimeoutSignal(timeoutMs);
    try {
      const res = await fetch(`${cfg.baseUrl}${path}`, {
        ...options,
        headers,
        signal: options.signal || signal
      });
      const body = await parseResponseBody(res);
      return { res, body };
    } catch (err) {
      if (err && (err.name === "TimeoutError" || err.name === "AbortError")) {
        throw new Error("Request timed out — check network connection.");
      }
      throw err;
    } finally {
      cleanup();
    }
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

  /* -------------------- Compound & Food Lookups (IDB-Cached Offline First) -------------------- */
  async function lookupCompounds(query = "", { limit = 20, offset = 0 } = {}) {
    const q = String(query || "").trim();
    const idb = getIdb();

    if (!isConfigured() || (typeof navigator !== "undefined" && !navigator.onLine)) {
      return idb.searchCachedCompounds(q, { limit, offset });
    }

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("limit", String(Math.min(50, Math.max(1, Number(limit) || 20))));
    params.set("offset", String(Math.max(0, Number(offset) || 0)));
    try {
      const { res, body } = await apiFetch(`/api/compounds?${params.toString()}`, { method: "GET" });
      if (!res.ok) throw new Error(body?.error || `Compounds lookup failed (${res.status})`);
      if (Array.isArray(body?.items) && body.items.length > 0) {
        await idb.upsertCachedCompounds(body.items).catch(() => {});
      }
      return { ...body, cached: false };
    } catch (err) {
      const fallback = await idb.searchCachedCompounds(q, { limit, offset }).catch(() => ({ items: [], cached: true }));
      if (fallback.items.length > 0) return fallback;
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

  /* -------------------- Dirty Summary & Vault Stats -------------------- */
  async function refreshVaultStats() {
    try {
      lastKnownVaultStats = await getIdb().getVaultStats();
    } catch (_) {
      lastKnownVaultStats = { total: 0, synced: 0, pending: 0, pendingDeletes: 0, failed: 0, totalBytes: 0 };
    }
    return lastKnownVaultStats;
  }

  function getDirtySummary() {
    const empty = { pchem: 0, orgo: 0, lab: 0, nutro: 0, shell: 0, photos: 0, failedPhotos: 0, total: 0 };
    if (typeof appHooks.getState !== "function") return empty;
    const contract = getContract();
    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const scopeKey = getScopeKey(cfg);
    const meta = loadMeta();
    const pushed = isPlainObject(meta.pushed[scopeKey]) ? meta.pushed[scopeKey] : {};
    const st = appHooks.getState();

    const modEntries = contract.extractModuleEntries(st, userId);
    for (const e of modEntries) {
      if (e.updated_at > posInt(pushed[e.id])) {
        if (e.module_id === "pchem") empty.pchem++;
        else if (e.module_id === "orgo") empty.orgo++;
        else if (e.module_id === "lab-scan") empty.lab++;
        else if (e.module_id === "nutro") empty.nutro++;
      }
    }
    const shellEntries = contract.extractShellEntries(st, userId);
    for (const e of shellEntries) {
      if (e.updated_at > posInt(pushed[e.id])) empty.shell++;
    }
    empty.photos = lastKnownVaultStats.pending;
    empty.failedPhotos = lastKnownVaultStats.failed;
    empty.total = empty.pchem + empty.orgo + empty.lab + empty.nutro + empty.shell + empty.photos;
    return empty;
  }

  /* -------------------- Offline R2 Photo Vault (IDB v2 Split) -------------------- */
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
    const rand =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
        : Math.random().toString(36).slice(2, 10);
    return `scn_${Date.now().toString(36)}_${rand}`;
  }

  async function uploadPhotoRecord(metaRec, cfgOverride = null, blobOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.enabled || !cfg.baseUrl || !cfg.apiKey) return { skipped: true };
    const idb = getIdb();
    const blob = blobOverride || (await idb.getPhotoBlob(metaRec.id));
    if (!metaRec || !blob) return { skipped: true };

    const userId = resolveEffectiveUserId(cfg);
    const form = new FormData();
    const ext = metaRec.mimeType === "image/png" ? "png" : metaRec.mimeType === "image/webp" ? "webp" : "jpg";
    form.append("file", blob, `${metaRec.id}.${ext}`);
    form.append("id", metaRec.id);
    form.append("target_type", metaRec.targetType);
    form.append("target_id", metaRec.targetId);
    if (metaRec.width) form.append("width", String(metaRec.width));
    if (metaRec.height) form.append("height", String(metaRec.height));
    if (metaRec.ocrText) form.append("ocr_text", String(metaRec.ocrText).slice(0, 4000));
    if (metaRec.caption) form.append("caption", String(metaRec.caption).slice(0, 240));
    form.append("updated_at", String(metaRec.updatedAt));

    try {
      const { res, body } = await apiFetch(
        "/api/scans",
        { method: "POST", userId, body: form, timeoutMs: UPLOAD_TIMEOUT_MS },
        cfg
      );
      if (res.status === 404 || res.status === 503) {
        r2Available = false;
        const msg = body?.error || "Worker needs deploy for R2 photo vault";
        await idb.putPhotoMeta({ ...metaRec, uploaded: false, syncError: msg });
        return { unavailable: true, error: msg };
      }
      if (!res.ok) {
        const msg = body?.error || `Photo upload failed (${res.status})`;
        await idb.putPhotoMeta({ ...metaRec, uploaded: false, syncError: msg });
        return { failed: true, error: msg };
      }
      r2Available = true;
      await idb.putPhotoMeta({ ...metaRec, uploaded: true, syncError: "" });
      return { uploaded: true, item: body?.item || null };
    } catch (err) {
      const msg = err?.message || "Photo upload failed";
      await idb.putPhotoMeta({ ...metaRec, uploaded: false, syncError: msg }).catch(() => {});
      return { failed: true, error: msg };
    }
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
      if (res.status === 503) r2Available = false;
      return { ok: true, unavailable: res.status === 503 };
    }
    if (!res.ok) {
      throw new Error(body?.error || `Photo delete failed (${res.status})`);
    }
    r2Available = true;
    return { ok: true };
  }

  async function saveScanPhoto({ id, targetType, targetId, source, ocrText = "", caption = "" } = {}) {
    if (!targetType || !targetId || !source) {
      throw new Error("targetType, targetId, and image source are required");
    }
    const idb = getIdb();
    const compressed = await compressSourceToPhoto(source);
    const now = Date.now();
    const metaRec = {
      id: id || makeScanId(),
      targetType: String(targetType),
      targetId: String(targetId),
      mimeType: compressed.mimeType,
      sizeBytes: compressed.sizeBytes,
      width: compressed.width,
      height: compressed.height,
      ocrText: String(ocrText || "").slice(0, 4000),
      caption: String(caption || "").slice(0, 240),
      thumbDataUrl: compressed.thumbDataUrl,
      etag: "",
      hasLocalBlob: true,
      uploaded: false,
      syncError: "",
      updatedAt: now,
      deletedAt: null
    };
    await idb.putPhoto(metaRec, compressed.blob);
    await refreshVaultStats();
    emitPhotosChange();
    emitStatus();

    let remoteStatus = "local_only";
    if (isConfigured() && (typeof navigator === "undefined" || navigator.onLine)) {
      const res = await uploadPhotoRecord(metaRec, null, compressed.blob);
      if (res.uploaded) {
        remoteStatus = "uploaded";
        lastPhotoError = "";
      } else if (res.unavailable) {
        remoteStatus = "vault_unavailable";
        lastPhotoError = res.error || "R2 vault unavailable";
      } else if (res.failed) {
        remoteStatus = "failed";
        lastPhotoError = res.error || "Photo upload failed";
      }
      await refreshVaultStats();
      emitPhotosChange();
      emitStatus();
    }
    return { ...metaRec, remoteStatus };
  }

  async function listScanPhotos({ targetType, targetId } = {}) {
    try {
      return await getIdb().listPhotoMeta({ targetType, targetId });
    } catch (_) {
      return [];
    }
  }

  async function listAllScanPhotosMap() {
    const map = {};
    try {
      const all = await getIdb().getAllPhotoMeta();
      for (const rec of all) {
        if (rec.deletedAt) continue;
        const key = `${rec.targetType}:${rec.targetId}`;
        if (!map[key]) map[key] = [];
        map[key].push(rec);
      }
      for (const list of Object.values(map)) {
        list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      }
    } catch (_) {}
    return map;
  }

  async function getScanPhotoObjectUrl(id) {
    const idb = getIdb();
    const rec = await idb.getPhotoMeta(id);
    if (!rec || rec.deletedAt) throw new Error("Photo not found");
    const localBlob = await idb.getPhotoBlob(id);
    if (localBlob) {
      const url = URL.createObjectURL(localBlob);
      return { url, revoke: () => URL.revokeObjectURL(url), record: rec };
    }
    if (!isConfigured() || (typeof navigator !== "undefined" && !navigator.onLine)) {
      if (rec.thumbDataUrl) {
        return { url: rec.thumbDataUrl, revoke: () => {}, record: rec, isThumbOnly: true };
      }
      throw new Error("Offline — full photo not cached locally");
    }

    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const headers = {
      "X-API-Key": cfg.apiKey,
      "X-User-Id": userId
    };
    if (rec.etag) headers["If-None-Match"] = rec.etag;

    const { signal, cleanup } = createTimeoutSignal(UPLOAD_TIMEOUT_MS);
    let res;
    try {
      res = await fetch(`${cfg.baseUrl}/api/scans/${encodeURIComponent(id)}`, {
        method: "GET",
        headers,
        signal
      });
    } finally {
      cleanup();
    }

    if (!res.ok) throw new Error(`Could not fetch photo (${res.status})`);
    const blob = await res.blob();
    const etag = res.headers.get("ETag") || rec.etag || "";
    let thumbDataUrl = rec.thumbDataUrl || "";
    if (!thumbDataUrl) {
      try {
        const compressed = await compressSourceToPhoto(blob, { maxDim: PHOTO_MAX_DIM, quality: PHOTO_QUALITY });
        thumbDataUrl = compressed.thumbDataUrl;
      } catch (_) {}
    }
    const nextMeta = await idb.putPhoto({ ...rec, thumbDataUrl, etag, uploaded: true, syncError: "" }, blob);
    emitPhotosChange();
    const url = URL.createObjectURL(blob);
    return { url, revoke: () => URL.revokeObjectURL(url), record: nextMeta };
  }

  async function deleteScanPhoto(id) {
    const idb = getIdb();
    const rec = await idb.getPhotoMeta(id);
    if (!rec) return { ok: false };
    const now = Math.max(Date.now(), (rec.updatedAt || 0) + 1);
    const tomb = { ...rec, thumbDataUrl: "", deletedAt: now, updatedAt: now, uploaded: false, syncError: "" };
    await idb.putPhoto(tomb, null);
    await refreshVaultStats();
    emitPhotosChange();
    emitStatus();

    if (isConfigured() && (typeof navigator === "undefined" || navigator.onLine)) {
      try {
        await deleteRemotePhoto(id);
        await idb.putPhotoMeta({ ...tomb, uploaded: true, syncError: "" });
        await refreshVaultStats();
        emitStatus();
      } catch (err) {
        const msg = err?.message || "Photo delete sync failed";
        lastPhotoError = msg;
        await idb.putPhotoMeta({ ...tomb, uploaded: false, syncError: msg }).catch(() => {});
        await refreshVaultStats();
        emitStatus();
      }
    }
    return { ok: true };
  }

  async function applyPulledScanRows(scanRows) {
    if (!Array.isArray(scanRows) || scanRows.length === 0) return 0;
    const idb = getIdb();
    const existingList = await idb.getAllPhotoMeta();
    const existingMap = new Map(existingList.map((r) => [r.id, r]));
    const toWrite = [];

    for (const row of scanRows) {
      const ts = posInt(row?.updated_at);
      if (!row?.id || !ts) continue;
      const local = existingMap.get(row.id);
      if (!local || ts > posInt(local.updatedAt)) {
        toWrite.push({
          id: row.id,
          targetType: row.target_type,
          targetId: row.target_id,
          mimeType: row.mime_type || "image/jpeg",
          sizeBytes: row.size_bytes || 0,
          width: row.width || null,
          height: row.height || null,
          ocrText: row.ocr_text || "",
          caption: row.caption || "",
          thumbDataUrl: row.deleted_at ? "" : local?.thumbDataUrl || "",
          etag: local?.etag || "",
          hasLocalBlob: row.deleted_at ? false : Boolean(local?.hasLocalBlob),
          uploaded: true,
          syncError: "",
          updatedAt: ts,
          deletedAt: posInt(row.deleted_at) || null
        });
      }
    }
    if (toWrite.length > 0) {
      await idb.putPhotoMetaBatch(toWrite);
    }
    return toWrite.length;
  }

  async function pushPendingPhotos(cfg) {
    const idb = getIdb();
    const allMeta = await idb.getAllPhotoMeta();
    let pushed = 0;
    let deleted = 0;
    let failed = 0;
    let unavailable = false;
    let firstError = "";

    for (const rec of allMeta) {
      if (rec.uploaded) continue;
      if (rec.deletedAt) {
        try {
          const delRes = await deleteRemotePhoto(rec.id, cfg);
          if (delRes.unavailable) {
            unavailable = true;
            firstError = "Worker needs deploy for R2 photo vault";
            break;
          }
          if (delRes.ok) {
            await idb.putPhotoMeta({ ...rec, uploaded: true, syncError: "" });
            deleted++;
          }
        } catch (err) {
          failed++;
          const msg = err?.message || "Photo delete failed";
          if (!firstError) firstError = msg;
          await idb.putPhotoMeta({ ...rec, uploaded: false, syncError: msg }).catch(() => {});
        }
      } else if (rec.hasLocalBlob) {
        const upRes = await uploadPhotoRecord(rec, cfg);
        if (upRes.unavailable) {
          unavailable = true;
          firstError = upRes.error || "Worker needs deploy for R2 photo vault";
          break;
        }
        if (upRes.uploaded) {
          pushed++;
        } else if (upRes.failed) {
          failed++;
          if (!firstError) firstError = upRes.error || "Photo upload failed";
        }
      }
    }

    lastPhotoError = firstError;
    await refreshVaultStats();
    return { pushed, deleted, failed, unavailable, error: firstError };
  }

  async function retryFailedPhotos() {
    if (!isConfigured()) return { ok: false, error: "Configure Cloudflare D1 Sync first." };
    if (typeof navigator !== "undefined" && !navigator.onLine) return { ok: false, offline: true };
    const cfg = getConfig();
    const res = await pushPendingPhotos(cfg);
    if (res.pushed > 0 || res.deleted > 0 || res.failed > 0) emitPhotosChange();
    emitStatus();
    return { ok: res.failed === 0 && !res.unavailable, ...res };
  }

  /* -------------------- Delta Pull & Batch Push Engines -------------------- */
  async function pullCombinedDelta(cfg, userId, cursors) {
    const entries = [];
    const shell = [];
    const scans = [];
    let curE = { ...cursors.entries };
    let curS = { ...cursors.shell };
    let curP = { ...cursors.scans };
    let usedCombined = true;

    for (let page = 0; page < 40; page++) {
      const qs = new URLSearchParams({
        entries_ts: String(curE.ts),
        entries_id: curE.id,
        shell_ts: String(curS.ts),
        shell_id: curS.id,
        scans_ts: String(curP.ts),
        scans_id: curP.id,
        limit: String(PULL_LIMIT)
      });
      const { res, body } = await apiFetch(`/api/sync/delta?${qs.toString()}`, { method: "GET", userId }, cfg);
      if (res.status === 404) {
        usedCombined = false;
        break;
      }
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid D1 API key (401 Unauthorized).");
        throw new Error(body?.error || `Delta sync failed (${res.status})`);
      }

      if (typeof body?.r2_enabled === "boolean") {
        r2Available = body.r2_enabled;
      }

      const eItems = Array.isArray(body?.entries?.items) ? body.entries.items : [];
      const sItems = Array.isArray(body?.shell?.items) ? body.shell.items : [];
      const pItems = Array.isArray(body?.scans?.items) ? body.scans.items : [];

      entries.push(...eItems);
      shell.push(...sItems);
      scans.push(...pItems);

      if (body?.entries?.next_cursor) curE = body.entries.next_cursor;
      if (body?.shell?.next_cursor) curS = body.shell.next_cursor;
      if (body?.scans?.next_cursor) curP = body.scans.next_cursor;

      const more = Boolean(body?.entries?.has_more || body?.shell?.has_more || body?.scans?.has_more);
      if (!more || (eItems.length === 0 && sItems.length === 0 && pItems.length === 0)) break;
    }

    if (usedCombined) {
      return {
        entries,
        shell,
        scans,
        nextCursors: { entries: curE, shell: curS, scans: curP },
        shellUnavailable: false,
        scansUnavailable: false
      };
    }

    // Legacy fallback if remote Worker has not yet been redeployed with /api/sync/delta
    return pullLegacyThreeRoutes(cfg, userId, cursors);
  }

  async function pullLegacyRoute(cfg, userId, path, cursor) {
    const items = [];
    let offset = 0;
    let nextTs = cursor.ts;
    let nextId = cursor.id;
    let unavailable = false;

    for (let page = 0; page < 40; page++) {
      const qs = new URLSearchParams({
        since: String(cursor.ts),
        limit: String(PULL_LIMIT),
        offset: String(offset)
      });
      const { res, body } = await apiFetch(`${path}?${qs.toString()}`, { method: "GET", userId }, cfg);
      if (res.status === 404 || res.status === 503) {
        unavailable = true;
        break;
      }
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid D1 API key (401 Unauthorized).");
        throw new Error(body?.error || `D1 pull failed (${res.status})`);
      }
      const batch = Array.isArray(body?.items) ? body.items : [];
      for (const row of batch) {
        items.push(row);
        const ts = posInt(row?.updated_at);
        if (ts > nextTs || (ts === nextTs && String(row.id || "") > nextId)) {
          nextTs = ts;
          nextId = String(row.id || "");
        }
      }
      if (!body?.has_more || batch.length === 0) break;
      offset += batch.length;
    }

    return { items, nextCursor: { ts: nextTs, id: nextId }, unavailable };
  }

  async function pullLegacyThreeRoutes(cfg, userId, cursors) {
    const [eRes, sRes, pRes] = await Promise.all([
      pullLegacyRoute(cfg, userId, "/api/entries", cursors.entries),
      pullLegacyRoute(cfg, userId, "/api/shell", cursors.shell),
      pullLegacyRoute(cfg, userId, "/api/scans", cursors.scans)
    ]);
    if (pRes.unavailable) r2Available = false;
    return {
      entries: eRes.items,
      shell: sRes.items,
      scans: pRes.items,
      nextCursors: {
        entries: eRes.nextCursor,
        shell: sRes.nextCursor,
        scans: pRes.nextCursor
      },
      shellUnavailable: sRes.unavailable,
      scansUnavailable: pRes.unavailable
    };
  }

  async function pushBatchEndpoint(cfg, userId, path, entries) {
    let applied = 0;
    let skipped = 0;
    const syncedMap = {};

    for (let i = 0; i < entries.length; i += PUSH_BATCH_SIZE) {
      const chunk = entries.slice(i, i + PUSH_BATCH_SIZE);
      const { res, body } = await apiFetch(
        path,
        { method: "POST", userId, body: JSON.stringify({ entries: chunk }) },
        cfg
      );
      if (res.status === 404 && path === "/api/shell/sync") {
        return { applied: 0, skipped: 0, syncedMap: {} };
      }
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid D1 API key (401 Unauthorized).");
        const firstIssue =
          Array.isArray(body?.issues) && body.issues[0]
            ? ` (${body.issues[0].path}: ${body.issues[0].message})`
            : "";
        throw new Error((body?.error || `D1 push failed (${res.status})`) + firstIssue);
      }
      applied += Number(body?.applied) || 0;
      skipped += Number(body?.skipped) || 0;
      const resultList = Array.isArray(body?.results) ? body.results : [];
      chunk.forEach((entry, idx) => {
        const rowStatus = resultList[idx]?.status;
        if (!rowStatus || rowStatus === "applied") {
          syncedMap[entry.id] = entry.updated_at;
        }
      });
    }

    return { applied, skipped, syncedMap };
  }

  async function applyPulledPayload(pullResult, scopePushed, userId, workingState) {
    const contract = getContract();
    const mergeFn = appHooks.mergeStates || window.mergeStates;
    let nextState = workingState;
    let mergedChanged = false;

    const { patchModules, referenceEntries, hasModuleChanges } = contract.applyRemoteModuleEntries(pullResult.entries);

    const refsCache = readJson(REFS_STORAGE_KEY, {}) || {};
    for (const ref of referenceEntries) {
      if (ref.deleted_at) delete refsCache[ref.id];
      else refsCache[ref.id] = ref;
    }
    if (referenceEntries.length > 0) writeJson(REFS_STORAGE_KEY, refsCache);

    for (const row of pullResult.entries) {
      const ts = posInt(row?.updated_at);
      if (ts <= 0) continue;
      for (const tid of contract.resolveModuleTrackIds(row, userId)) {
        if (ts > posInt(scopePushed[tid])) scopePushed[tid] = ts;
      }
    }

    if (hasModuleChanges && typeof mergeFn === "function") {
      const prevJson = JSON.stringify(nextState?.modules || {});
      const merged = mergeFn(nextState, { ...nextState, modules: patchModules });
      if (JSON.stringify(merged?.modules || {}) !== prevJson) {
        nextState = merged;
        mergedChanged = true;
      }
    }

    if (!pullResult.shellUnavailable && pullResult.shell.length > 0) {
      const { patch: shellPatch, hasChanges: hasShellChanges } = contract.applyRemoteShellEntries(
        pullResult.shell,
        nextState
      );
      for (const row of pullResult.shell) {
        const ts = posInt(row?.updated_at);
        if (ts <= 0) continue;
        for (const tid of contract.resolveShellTrackIds(row, userId)) {
          if (ts > posInt(scopePushed[tid])) scopePushed[tid] = ts;
        }
      }
      if (hasShellChanges && typeof mergeFn === "function") {
        const prevFull = JSON.stringify(nextState || {});
        const mergedFull = mergeFn(nextState, { ...shellPatch, modules: nextState.modules });
        if (JSON.stringify(mergedFull || {}) !== prevFull) {
          nextState = mergedFull;
          mergedChanged = true;
        }
      }
    }

    let pulledScans = 0;
    if (!pullResult.scansUnavailable && pullResult.scans.length > 0) {
      pulledScans = await applyPulledScanRows(pullResult.scans);
    }

    if (mergedChanged) {
      appHooks.saveState(nextState, { skipSyncQueue: true });
    }

    return {
      workingState: nextState,
      mergedChanged,
      pulledScans,
      refCount: Object.keys(refsCache).length
    };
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

    const contract = getContract();
    const cfg = getConfig();
    const userId = resolveEffectiveUserId(cfg);
    const scopeKey = getScopeKey(cfg);
    const shellScopeKey = `${scopeKey}#shell`;
    const scanScopeKey = `${scopeKey}#scans`;
    setStatus("syncing", "");

    try {
      const meta = loadMeta();
      const startCursors = {
        entries: contract.normalizeCursor(meta.cursors[scopeKey]),
        shell: contract.normalizeCursor(meta.cursors[shellScopeKey]),
        scans: contract.normalizeCursor(meta.cursors[scanScopeKey])
      };
      const scopePushed = isPlainObject(meta.pushed[scopeKey]) ? { ...meta.pushed[scopeKey] } : {};

      // 1. Single-RTT combined delta pull across entries, shell, and scan_photos
      const pull = await pullCombinedDelta(cfg, userId, startCursors);
      let workingState = appHooks.getState();
      const applied1 = await applyPulledPayload(pull, scopePushed, userId, workingState);
      workingState = applied1.workingState;
      let mergedChanged = applied1.mergedChanged;
      let pulledScans = applied1.pulledScans;
      let refCount = applied1.refCount;

      // 2. Push dirty module entries
      const candidateEntries = contract.extractModuleEntries(workingState, userId);
      const dirtyEntries = candidateEntries.filter((e) => e.updated_at > posInt(scopePushed[e.id]));
      let pushResult = { applied: 0, skipped: 0, syncedMap: {} };
      if (dirtyEntries.length > 0) {
        pushResult = await pushBatchEndpoint(cfg, userId, "/api/entries/sync", dirtyEntries);
        Object.assign(scopePushed, pushResult.syncedMap);
      }

      // 3. Push dirty shell entries
      let shellPushResult = { applied: 0, skipped: 0, syncedMap: {} };
      if (!pull.shellUnavailable) {
        const shellCandidates = contract.extractShellEntries(workingState, userId);
        const dirtyShell = shellCandidates.filter((e) => e.updated_at > posInt(scopePushed[e.id]));
        if (dirtyShell.length > 0) {
          shellPushResult = await pushBatchEndpoint(cfg, userId, "/api/shell/sync", dirtyShell);
          Object.assign(scopePushed, shellPushResult.syncedMap);
        }
      }

      // 4. Deterministic conflict resolution: if server skipped any stale local rows,
      // re-pull immediately from pre-push cursors so remote LWW winners merge cleanly.
      const totalSkipped = pushResult.skipped + shellPushResult.skipped;
      let finalCursors = pull.nextCursors;
      if (totalSkipped > 0) {
        const conflictPull = await pullCombinedDelta(cfg, userId, {
          entries: { ts: 0, id: "" },
          shell: { ts: 0, id: "" },
          scans: pull.nextCursors.scans
        });
        const applied2 = await applyPulledPayload(conflictPull, scopePushed, userId, workingState);
        workingState = applied2.workingState;
        mergedChanged = mergedChanged || applied2.mergedChanged;
        refCount = applied2.refCount;
        finalCursors = conflictPull.nextCursors;
        if (typeof appHooks.onConflictMerged === "function") {
          try {
            appHooks.onConflictMerged(totalSkipped);
          } catch (_) {}
        }
      }

      // 5. Push pending R2 photos (surfaces failures cleanly instead of swallowing)
      let photoPush = { pushed: 0, deleted: 0, failed: 0, unavailable: false, error: "" };
      if (!pull.scansUnavailable) {
        photoPush = await pushPendingPhotos(cfg);
      } else {
        await refreshVaultStats();
      }

      // Advance strict composite keyset cursors (zero 1ms overlap re-fetches)
      meta.cursors[scopeKey] = finalCursors.entries;
      meta.cursors[shellScopeKey] = finalCursors.shell;
      meta.cursors[scanScopeKey] = finalCursors.scans;
      meta.pushed[scopeKey] = scopePushed;
      meta.lastSyncedAt = Date.now();
      meta.lastPulledCount = pull.entries.length + pull.shell.length + pulledScans;
      meta.lastPushedCount = pushResult.applied + shellPushResult.applied + photoPush.pushed;
      meta.lastRefCount = refCount;
      saveMeta(meta);
      lastSyncCompletedAt = Date.now();

      if (pulledScans > 0 || photoPush.pushed > 0 || photoPush.deleted > 0 || photoPush.failed > 0) {
        emitPhotosChange();
      }

      setStatus("synced", "");
      if (mergedChanged && typeof appHooks.onStateMerged === "function") {
        appHooks.onStateMerged(workingState);
      }

      return {
        ok: true,
        pulled: meta.lastPulledCount,
        pushed: meta.lastPushedCount,
        skipped: totalSkipped,
        photoFailed: photoPush.failed,
        photoError: photoPush.error,
        mergedChanged,
        refs: refCount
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

  async function syncScanPhotos(cfgOverride = null) {
    const cfg = cfgOverride || getConfig();
    if (!cfg.enabled || !cfg.baseUrl || !cfg.apiKey) return { skipped: true };
    if (typeof navigator !== "undefined" && !navigator.onLine) return { offline: true };
    const pushRes = await pushPendingPhotos(cfg);
    if (pushRes.pushed > 0 || pushRes.deleted > 0 || pushRes.failed > 0) emitPhotosChange();
    emitStatus();
    return pushRes;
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
    refreshVaultStats().then(() => emitStatus()).catch(() => {});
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
        const dirtyTotal = getDirtySummary().total;
        if (dirtyTotal > 0 || Date.now() - lastSyncCompletedAt >= VISIBILITY_COOLDOWN_MS) {
          syncNow();
        }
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
    getVaultStats: refreshVaultStats,
    saveScanPhoto,
    listScanPhotos,
    listAllScanPhotosMap,
    getScanPhotoObjectUrl,
    deleteScanPhoto,
    onPhotosChange,
    syncScanPhotos,
    retryFailedPhotos,
    syncNow,
    queueSync,
    configureApp,
    __internal: {
      makeScopedEntryId: (...args) => getContract().makeScopedEntryId(...args),
      extractEntriesFromState: (...args) => getContract().extractModuleEntries(...args),
      applyRemoteEntriesToPatch: (...args) => getContract().applyRemoteModuleEntries(...args),
      extractShellEntriesFromState: (...args) => getContract().extractShellEntries(...args),
      applyRemoteShellEntriesToPatch: (...args) => getContract().applyRemoteShellEntries(...args)
    }
  };
})();
