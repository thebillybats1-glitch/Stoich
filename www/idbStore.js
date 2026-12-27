(() => {
  "use strict";

  const DB_NAME = "stoich_scan_photos_v1";
  const DB_VERSION = 2;
  const LEGACY_PHOTO_STORE = "photos";
  const META_STORE = "photo_meta";
  const BLOB_STORE = "photo_blobs";
  const COMPOUNDS_STORE = "compounds_cache";
  const LEGACY_COMPOUNDS_LS_KEY = "stoich_compounds_cache_v1";
  const MAX_CACHED_COMPOUNDS = 500;

  // Offline starter pack matching backend/seed.sql + common bench reagents
  const STARTER_COMPOUNDS = [
    {
      id: "cmp_h2o",
      formula: "H2O",
      iupac_name: "Water",
      cas_number: "7732-18-5",
      molar_mass: 18.015,
      smiles: "O",
      pka: 14.0,
      bp_c: 100.0,
      mp_c: 0.0,
      density: 0.997,
      thermo: { state: "l", dHf_kJ_mol: -285.83, dGf_kJ_mol: -237.13, S0_J_mol_K: 69.95 }
    },
    {
      id: "cmp_hcl",
      formula: "HCl",
      iupac_name: "Hydrogen chloride",
      cas_number: "7647-01-0",
      molar_mass: 36.458,
      smiles: "Cl",
      pka: -6.3,
      bp_c: -85.05,
      mp_c: -114.22,
      density: 1.18,
      thermo: { state: "g", dHf_kJ_mol: -92.31, dGf_kJ_mol: -95.30, S0_J_mol_K: 186.91 }
    },
    {
      id: "cmp_naoh",
      formula: "NaOH",
      iupac_name: "Sodium hydroxide",
      cas_number: "1310-73-2",
      molar_mass: 39.997,
      smiles: "[Na+].[OH-]",
      pka: 13.8,
      bp_c: 1388.0,
      mp_c: 323.0,
      density: 2.13,
      thermo: { state: "s", dHf_kJ_mol: -425.61, dGf_kJ_mol: -379.49, S0_J_mol_K: 64.46 }
    },
    {
      id: "cmp_h2so4",
      formula: "H2SO4",
      iupac_name: "Sulfuric acid",
      cas_number: "7664-93-9",
      molar_mass: 98.079,
      smiles: "OS(=O)(=O)O",
      pka: -3.0,
      bp_c: 337.0,
      mp_c: 10.31,
      density: 1.8302,
      thermo: { state: "l", dHf_kJ_mol: -813.99, dGf_kJ_mol: -689.90, S0_J_mol_K: 156.90 }
    },
    {
      id: "cmp_etoh",
      formula: "C2H5OH",
      iupac_name: "Ethanol",
      cas_number: "64-17-5",
      molar_mass: 46.069,
      smiles: "CCO",
      pka: 15.9,
      bp_c: 78.24,
      mp_c: -114.14,
      density: 0.789,
      thermo: { state: "l", dHf_kJ_mol: -277.69, dGf_kJ_mol: -174.78, S0_J_mol_K: 160.70 }
    },
    {
      id: "cmp_acoh",
      formula: "CH3COOH",
      iupac_name: "Acetic acid",
      cas_number: "64-19-7",
      molar_mass: 60.052,
      smiles: "CC(=O)O",
      pka: 4.76,
      bp_c: 117.9,
      mp_c: 16.6,
      density: 1.049,
      thermo: { state: "l", dHf_kJ_mol: -484.30, dGf_kJ_mol: -389.90, S0_J_mol_K: 159.80 }
    },
    {
      id: "cmp_benzene",
      formula: "C6H6",
      iupac_name: "Benzene",
      cas_number: "71-43-2",
      molar_mass: 78.114,
      smiles: "c1ccccc1",
      pka: null,
      bp_c: 80.1,
      mp_c: 5.5,
      density: 0.876,
      thermo: { state: "l", dHf_kJ_mol: 49.08, dGf_kJ_mol: 124.50, S0_J_mol_K: 173.40 }
    },
    {
      id: "cmp_kmno4",
      formula: "KMnO4",
      iupac_name: "Potassium permanganate",
      cas_number: "7722-64-7",
      molar_mass: 158.034,
      smiles: "[K+].[O-][Mn](=O)(=O)=O",
      pka: null,
      bp_c: null,
      mp_c: 240.0,
      density: 2.703,
      thermo: { state: "s", dHf_kJ_mol: -837.20, dGf_kJ_mol: -737.60, S0_J_mol_K: 171.71 }
    },
    {
      id: "cmp_nacl",
      formula: "NaCl",
      iupac_name: "Sodium chloride",
      cas_number: "7647-14-5",
      molar_mass: 58.443,
      smiles: "[Na+].[Cl-]",
      pka: null,
      bp_c: 1465.0,
      mp_c: 800.7,
      density: 2.165,
      thermo: { state: "s", dHf_kJ_mol: -411.15, dGf_kJ_mol: -384.14, S0_J_mol_K: 72.13 }
    },
    {
      id: "cmp_nahco3",
      formula: "NaHCO3",
      iupac_name: "Sodium bicarbonate",
      cas_number: "144-55-8",
      molar_mass: 84.007,
      smiles: "[Na+].OC(=O)[O-]",
      pka: 10.33,
      bp_c: null,
      mp_c: 50.0,
      density: 2.2,
      thermo: { state: "s", dHf_kJ_mol: -950.81, dGf_kJ_mol: -851.0, S0_J_mol_K: 101.7 }
    },
    {
      id: "cmp_nh3",
      formula: "NH3",
      iupac_name: "Ammonia",
      cas_number: "7664-41-7",
      molar_mass: 17.031,
      smiles: "N",
      pka: 9.25,
      bp_c: -33.34,
      mp_c: -77.73,
      density: 0.73,
      thermo: { state: "g", dHf_kJ_mol: -45.9, dGf_kJ_mol: -16.4, S0_J_mol_K: 192.77 }
    },
    {
      id: "cmp_meoh",
      formula: "CH3OH",
      iupac_name: "Methanol",
      cas_number: "67-56-1",
      molar_mass: 32.042,
      smiles: "CO",
      pka: 15.5,
      bp_c: 64.7,
      mp_c: -97.6,
      density: 0.792,
      thermo: { state: "l", dHf_kJ_mol: -239.2, dGf_kJ_mol: -166.6, S0_J_mol_K: 126.8 }
    }
  ];

  let dbPromise = null;
  let compoundsInitPromise = null;

  function toMetaRecord(rec) {
    return {
      id: String(rec.id),
      targetType: String(rec.targetType || "other"),
      targetId: String(rec.targetId || ""),
      mimeType: String(rec.mimeType || "image/jpeg"),
      sizeBytes: Number(rec.sizeBytes) || 0,
      width: rec.width ?? null,
      height: rec.height ?? null,
      ocrText: String(rec.ocrText || ""),
      caption: String(rec.caption || ""),
      thumbDataUrl: String(rec.thumbDataUrl || ""),
      etag: rec.etag ? String(rec.etag) : "",
      hasLocalBlob: Boolean(rec.hasLocalBlob || rec.blob),
      uploaded: Boolean(rec.uploaded),
      syncError: rec.syncError ? String(rec.syncError) : "",
      updatedAt: Number(rec.updatedAt) || 0,
      deletedAt: rec.deletedAt ? Number(rec.deletedAt) : null
    };
  }

  function openDb() {
    if (dbPromise) return dbPromise;
    if (typeof indexedDB === "undefined") {
      return Promise.reject(new Error("IndexedDB unavailable"));
    }
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        const tx = req.transaction;

        if (!db.objectStoreNames.contains(META_STORE)) {
          const metaStore = db.createObjectStore(META_STORE, { keyPath: "id" });
          metaStore.createIndex("target", ["targetType", "targetId"], { unique: false });
          metaStore.createIndex("updatedAt", "updatedAt", { unique: false });
          metaStore.createIndex("uploaded", "uploaded", { unique: false });
        }
        if (!db.objectStoreNames.contains(BLOB_STORE)) {
          db.createObjectStore(BLOB_STORE, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(COMPOUNDS_STORE)) {
          const cmpStore = db.createObjectStore(COMPOUNDS_STORE, { keyPath: "id" });
          cmpStore.createIndex("cachedAt", "cachedAt", { unique: false });
        }

        // Lossless v1 -> v2 migration: split legacy monolithic `photos` store into `photo_meta` + `photo_blobs`
        if (db.objectStoreNames.contains(LEGACY_PHOTO_STORE) && tx) {
          const oldStore = tx.objectStore(LEGACY_PHOTO_STORE);
          const metaStore = tx.objectStore(META_STORE);
          const blobStore = tx.objectStore(BLOB_STORE);
          const cursorReq = oldStore.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor) {
              const rec = cursor.value;
              if (rec && rec.id) {
                metaStore.put(toMetaRecord(rec));
                if (rec.blob) {
                  blobStore.put({ id: String(rec.id), blob: rec.blob });
                }
              }
              cursor.continue();
            } else {
              try {
                oldStore.clear();
              } catch (_) {}
            }
          };
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error("Could not open Stoich IndexedDB"));
      };
    });
    return dbPromise;
  }

  function runTx(storeNames, mode, fn) {
    return openDb().then(
      (db) =>
        new Promise((resolve, reject) => {
          const tx = db.transaction(storeNames, mode);
          let result;
          tx.oncomplete = () => resolve(result);
          tx.onerror = () => reject(tx.error || new Error("IndexedDB transaction error"));
          tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
          try {
            result = fn(tx, (val) => {
              result = val;
            });
          } catch (err) {
            try {
              tx.abort();
            } catch (_) {}
            reject(err);
          }
        })
    );
  }

  /* -------------------- Photo Metadata & Lazy Blob Store -------------------- */
  function getAllPhotoMeta() {
    return runTx([META_STORE], "readonly", (tx, setResult) => {
      const req = tx.objectStore(META_STORE).getAll();
      req.onsuccess = () => setResult(Array.isArray(req.result) ? req.result : []);
    });
  }

  function listPhotoMeta({ targetType, targetId } = {}) {
    if (targetType && targetId) {
      return runTx([META_STORE], "readonly", (tx, setResult) => {
        const idx = tx.objectStore(META_STORE).index("target");
        const req = idx.getAll(IDBKeyRange.only([String(targetType), String(targetId)]));
        req.onsuccess = () => {
          const rows = Array.isArray(req.result) ? req.result : [];
          setResult(
            rows
              .filter((r) => !r.deletedAt)
              .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
          );
        };
      });
    }
    return getAllPhotoMeta().then((rows) =>
      rows
        .filter((r) => !r.deletedAt)
        .filter((r) => (!targetType || r.targetType === targetType) && (!targetId || r.targetId === targetId))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
    );
  }

  function getPhotoMeta(id) {
    return runTx([META_STORE], "readonly", (tx, setResult) => {
      const req = tx.objectStore(META_STORE).get(String(id));
      req.onsuccess = () => setResult(req.result || null);
    });
  }

  function getPhotoBlob(id) {
    return runTx([BLOB_STORE], "readonly", (tx, setResult) => {
      const req = tx.objectStore(BLOB_STORE).get(String(id));
      req.onsuccess = () => setResult(req.result?.blob || null);
    });
  }

  function putPhoto(metaRecord, blob = undefined) {
    const cleanMeta = toMetaRecord({
      ...metaRecord,
      hasLocalBlob: blob === null ? false : blob !== undefined ? Boolean(blob) : Boolean(metaRecord.hasLocalBlob)
    });
    const stores = blob === undefined ? [META_STORE] : [META_STORE, BLOB_STORE];
    return runTx(stores, "readwrite", (tx, setResult) => {
      tx.objectStore(META_STORE).put(cleanMeta);
      if (blob === null) {
        tx.objectStore(BLOB_STORE).delete(cleanMeta.id);
      } else if (blob !== undefined) {
        tx.objectStore(BLOB_STORE).put({ id: cleanMeta.id, blob });
      }
      setResult(cleanMeta);
    });
  }

  function putPhotoMeta(metaRecord) {
    return putPhoto(metaRecord, undefined);
  }

  function putPhotoMetaBatch(records) {
    if (!Array.isArray(records) || records.length === 0) return Promise.resolve(0);
    return runTx([META_STORE, BLOB_STORE], "readwrite", (tx, setResult) => {
      const metaStore = tx.objectStore(META_STORE);
      const blobStore = tx.objectStore(BLOB_STORE);
      let count = 0;
      for (const rec of records) {
        if (!rec || !rec.id) continue;
        const cleanMeta = toMetaRecord(rec);
        metaStore.put(cleanMeta);
        if (cleanMeta.deletedAt) {
          blobStore.delete(cleanMeta.id);
        }
        count++;
      }
      setResult(count);
    });
  }

  function getVaultStats() {
    return getAllPhotoMeta()
      .then((rows) => {
        let total = 0;
        let synced = 0;
        let pending = 0;
        let failed = 0;
        let totalBytes = 0;
        let pendingDeletes = 0;
        for (const r of rows) {
          if (r.deletedAt) {
            if (!r.uploaded) {
              pending++;
              pendingDeletes++;
              if (r.syncError) failed++;
            }
            continue;
          }
          total++;
          totalBytes += Number(r.sizeBytes) || 0;
          if (r.uploaded) {
            synced++;
          } else {
            pending++;
            if (r.syncError) failed++;
          }
        }
        return { total, synced, pending, pendingDeletes, failed, totalBytes };
      })
      .catch(() => ({ total: 0, synced: 0, pending: 0, pendingDeletes: 0, failed: 0, totalBytes: 0 }));
  }

  /* -------------------- Offline Compounds Cache (IDB + Starter Seed) -------------------- */
  function ensureCompoundsInitialized() {
    if (compoundsInitPromise) return compoundsInitPromise;
    compoundsInitPromise = (async () => {
      let legacyItems = [];
      try {
        const raw = typeof localStorage !== "undefined" ? localStorage.getItem(LEGACY_COMPOUNDS_LS_KEY) : null;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            legacyItems = Object.values(parsed).filter((x) => x && x.id);
          }
        }
      } catch (_) {}

      const existing = await runTx([COMPOUNDS_STORE], "readonly", (tx, setResult) => {
        const req = tx.objectStore(COMPOUNDS_STORE).getAllKeys();
        req.onsuccess = () => setResult(new Set(Array.isArray(req.result) ? req.result : []));
      });

      const toInsert = [];
      const now = Date.now();
      for (const item of STARTER_COMPOUNDS) {
        if (!existing.has(item.id)) {
          toInsert.push({ ...item, cachedAt: 1 });
        }
      }
      for (const item of legacyItems) {
        toInsert.push({ ...item, cachedAt: now });
      }

      if (toInsert.length > 0) {
        await upsertCachedCompounds(toInsert);
      }
      if (legacyItems.length > 0) {
        try {
          localStorage.removeItem(LEGACY_COMPOUNDS_LS_KEY);
        } catch (_) {}
      }
    })().catch(() => {
      compoundsInitPromise = null;
    });
    return compoundsInitPromise;
  }

  function upsertCachedCompounds(items) {
    if (!Array.isArray(items) || items.length === 0) return Promise.resolve(0);
    const now = Date.now();
    return runTx([COMPOUNDS_STORE], "readwrite", (tx, setResult) => {
      const store = tx.objectStore(COMPOUNDS_STORE);
      let written = 0;
      for (const item of items) {
        if (!item || !item.id) continue;
        store.put({
          ...item,
          cachedAt: typeof item.cachedAt === "number" ? item.cachedAt : now
        });
        written++;
      }
      // Enforce LRU cap (500 entries)
      const countReq = store.count();
      countReq.onsuccess = () => {
        const excess = (countReq.result || 0) - MAX_CACHED_COMPOUNDS;
        if (excess > 0) {
          let removed = 0;
          const curReq = store.index("cachedAt").openCursor();
          curReq.onsuccess = () => {
            const cur = curReq.result;
            if (cur && removed < excess) {
              cur.delete();
              removed++;
              cur.continue();
            }
          };
        }
      };
      setResult(written);
    });
  }

  async function searchCachedCompounds(query = "", { limit = 20, offset = 0 } = {}) {
    await ensureCompoundsInitialized();
    const all = await runTx([COMPOUNDS_STORE], "readonly", (tx, setResult) => {
      const req = tx.objectStore(COMPOUNDS_STORE).getAll();
      req.onsuccess = () => setResult(Array.isArray(req.result) ? req.result : []);
    });

    const low = String(query || "").trim().toLowerCase();
    const hits = !low
      ? all
      : all.filter((c) => {
          const f = String(c?.formula || "").toLowerCase();
          const cas = String(c?.cas_number || "").toLowerCase();
          const name = String(c?.iupac_name || "").toLowerCase();
          return f === low || cas === low || name.startsWith(low) || f.includes(low) || name.includes(low);
        });

    hits.sort((a, b) => String(a?.iupac_name || "").localeCompare(String(b?.iupac_name || "")));
    return {
      items: hits.slice(offset, offset + limit),
      cached: true,
      totalCached: all.length,
      has_more: offset + limit < hits.length
    };
  }

  async function getCachedCompoundCount() {
    try {
      await ensureCompoundsInitialized();
      return await runTx([COMPOUNDS_STORE], "readonly", (tx, setResult) => {
        const req = tx.objectStore(COMPOUNDS_STORE).count();
        req.onsuccess = () => setResult(Number(req.result) || 0);
      });
    } catch (_) {
      return STARTER_COMPOUNDS.length;
    }
  }

  const api = {
    DB_NAME,
    DB_VERSION,
    STARTER_COMPOUNDS,
    openDb,
    getAllPhotoMeta,
    listPhotoMeta,
    getPhotoMeta,
    getPhotoBlob,
    putPhoto,
    putPhotoMeta,
    putPhotoMetaBatch,
    getVaultStats,
    upsertCachedCompounds,
    searchCachedCompounds,
    getCachedCompoundCount
  };

  if (typeof window !== "undefined") {
    window.StoichIDB = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
