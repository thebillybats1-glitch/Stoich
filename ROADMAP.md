# Stoich — Offline-First Chemistry Workbench Roadmap

> **Current Version:** `v1.2.0` (Phases 1–3 complete, Worker deployed with single-owner `ALLOWED_USER_IDS`, Android `versionCode 120`)  
> **Completed Track:** **v1.2 Architecture Hardening, Performance & Cohesion** (Phases 1–3 shipped & verified)  
> **Cloud Backend:** **Cloudflare Workers + D1 + R2** (sole cloud backend; legacy hardcoded Supabase removed)  
> **Engineering Guardrails:** 100% offline-first (zero runtime CDN dependencies), relative `./` paths, hash routing only, strict CSP hygiene (`connect-src` locked to Worker origin), fail-closed API/R2 cost guardrails.

---

## v1.2 Execution Roadmap (Approved 2026-12-27)

### Architectural Decisions Locked In
1. **Cloudflare D1 + R2 Only:** Remove hardcoded Supabase URL/anon key (`www/sync.js`), strip `https://*.supabase.co` from `www/index.html` CSP, and wire the topbar sync pill & Settings exclusively to Cloudflare D1 + R2 (with local JSON backup/restore preserved).
2. **Clean Graphite UI:** Remove the empty Icon/Emoji selector row from Habit and Routine modals in `www/app.js` to keep the graphite design minimal.
3. **Strict R2 Cost & Abuse Protection:** Enforce constant-time `X-API-Key` auth, fail-closed CORS (`ALLOWED_ORIGIN` exact allowlist, `403` on disallowed `OPTIONS` preflights), optional `ALLOWED_USER_IDS` allowlist, magic-byte image verification (JPEG/PNG/WebP), idempotent `POST`/`DELETE`, conditional `GET` (`If-None-Match` → `304`), orphan R2 object cleanup on D1 failure, and per-user quotas (`200` active photos / `100 MB` max).

---

### Phase 1 — Quick Wins & Critical Fixes
*Goal: Fix broken UI bindings, silent `experimentId` sync loss, fail-closed CORS/R2/input security gaps, parser safety bugs, and shell/SW hygiene with zero breaking data migrations.*

- [x] **Task 1.1 — Fix Broken PChem Bindings, Pin Replay & 360px Layout**
  - **Files:** `modules/pchem/src/island.ts`
  - **Approach:** Add `cmpQuery`, `ab.*`, `titr.*`, and `bl.*` to `setNestedField()`; add Enter-to-run on Compound Lookup / Formula / Equation inputs; add `acid_base`, `titration`, and `beer_lambert` replay cases to `loadPinnedCalculation()`; fix narrow-screen overflow on Compound Lookup stat cards and Beer-Lambert grid.
  - **Risks:** None (backward-compatible with existing pinned calcs).
  - **Verification:** `npm run test:pchem`, `npm run build:pchem`, 360px mobile check on Compound Lookup, Acid/Base, Titration, Beer-Lambert, and Pin replay.

- [x] **Task 1.2 — Harden Formula Parser, Equation Balancer & Note/OCR Regexes**
  - **Files:** `modules/pchem/src/engine/formula.ts`, `modules/pchem/src/engine/balancer.ts`, `modules/pchem/src/engine/__tests__/pchem.test.ts`, `www/noteActions.js`, `modules/lab-scan/src/engine/parser.ts`
  - **Approach:** Enforce `MAX_FORMULA_LEN = 256`, `MAX_BRACKET_DEPTH = 16`, `MAX_SEGMENTS = 12`, `MAX_ATOM_COUNT = 1e6`, and finite-value guards in `formula.ts`; fix `splitHydrateSegments()` for non-zero decimal subscripts (`Fe1.5O2`) while preserving `CuSO4.5H2O` / `CuSO4·5H2O`; cap `MAX_EQUATION_LEN = 512`, `MAX_SPECIES = 20`, `MAX_ELEMENTS = 25`, and `Number.MAX_SAFE_INTEGER` in `balancer.ts`; cap scanned text (`8000` chars / `200` lines) and eliminate nested `\s*(?:...|\s+)\s*` backtracking in `noteActions.js` and `lab-scan/src/engine/parser.ts`.
  - **Risks:** Pathological inputs return clean validation errors instead of hanging or crashing.
  - **Verification:** Add adversarial unit tests (deep nesting, numeric overflow, decimal subscripts, whitespace bombs) and run `npm test`.

- [x] **Task 1.3 — Backend Security, Fail-Closed CORS, Magic-Byte & R2 Cost Guardrails + `experimentId` Sync**
  - **Files:** `backend/src/index.ts`, `backend/src/schemas.ts`, `backend/wrangler.toml`, `backend/package.json`, `www/d1Sync.js`
  - **Approach:** Make `resolveAllowedOrigin()` null-safe and reject `*`; fail-closed `403` + `Vary: Origin` on disallowed `OPTIONS` preflights; expose `ETag` in CORS; verify magic bytes (JPEG/PNG/WebP) on `POST /api/scans`; add `Content-Security-Policy: default-src 'none'; sandbox` on `GET /api/scans/:id`; enforce `q <= 120`, `category <= 64`, sync batch `<= 256 KB`, per-entry `payload_json <= 32 KB`; add optional `ALLOWED_USER_IDS` allowlist; enforce R2 per-user quota (`200` active photos / `100 MB`), orphan rollback on D1 error, idempotent `POST` (`existing.updated_at >= now`) & `DELETE`, and `If-None-Match` → `304`; cache `/api/health` D1 probe for 15 s; add optional `experimentId` to `PchemPinnedCalcPayloadSchema`, `LabReadingPayloadSchema`, and `www/d1Sync.js`; fix `db:reset:local` to drop all 6 tables.
  - **Risks:** Spoofed MIME uploads now return `415`; existing D1 rows without `experimentId` remain valid.
  - **Verification:** `npm --prefix backend run cf-typegen && npm --prefix backend run typecheck`; local `wrangler dev --local` tests for `OPTIONS` (`403` vs `204`), `401` auth, `415` fake JPEG, `201` real JPEG, `304` `If-None-Match`, idempotent `DELETE`, and `experimentId` round-trip.

- [x] **Task 1.4 — Strip Supabase, Clean Graphite Modals, Routing Parity & SW Manifest Fix**
  - **Files:** `www/index.html`, `www/app.js`, `www/styles.css`, `www/sw.js`, `www/sync.js` (removed), `scripts/generate-sw-manifest.mjs`, `modules/orgo/src/orgo.css`
  - **Approach:** Remove `www/sync.js`, strip hardcoded Supabase URL/anon key and `https://*.supabase.co` from CSP, and wire `#sync-status-pill` + landing CTAs directly to Cloudflare D1 + R2 Settings / local workbench; remove the empty Icon/Emoji row from Habit and Routine modals; fix `#log/runs` (`dossier`) in `parseAppHash`, `navigateToTab`, `updateHeader`, and `NAV_SWITCHER_MENUS`; fix `addProtocolTask()` missing `createdAt`/`starred`/`tags`; mask `#d1-api-key` input value in Settings DOM; validate `thumbDataUrl` prefixes before rendering `<img>`; hash all `www/` shell assets in `scripts/generate-sw-manifest.mjs`; add responsive `@media (max-width: 480px)` rule to `.og-mode-bar`.
  - **Risks:** Removes legacy Supabase sync completely; local data and JSON backup/restore remain untouched. SW cache rotates cleanly on next online visit.
  - **Verification:** `npm run build`, `node --check www/app.js www/d1Sync.js www/sw.js`, verify zero `supabase` references in `www/`, verify `#log/runs`, Habit/Routine modals, and Settings masked key.

---

### Phase 2 — Core Optimization & Sync Architecture
*Goal: Eliminate IndexedDB memory bloat, minimize D1/R2 latency and read/write counts, unify module storage/sync contracts, and eliminate main-thread & DOM teardown jank.*

- [x] **Task 2.1 — IndexedDB v2 Split (`photo_meta` / `photo_blobs` / `compounds_cache`) & Batched Writes**
  - **Files:** `www/idbStore.js` (new), `www/d1Sync.js`, `www/index.html`, `www/sw.js`
  - **Approach:** Upgrade IndexedDB to v2 splitting lightweight `photo_meta` (indexed by `[targetType, targetId]`, `updatedAt`, `uploaded`) from lazy-loaded `photo_blobs`, migrating existing v1 records losslessly inside `onupgradeneeded`; batch pulled photo writes in one `readwrite` transaction; migrate `stoich_compounds_cache_v1` off `localStorage` into IDB `compounds_cache` (500-entry LRU) pre-seeded with 12 core lab compounds for instant offline cold-start lookup.
  - **Risks:** IDB v1 → v2 migration must preserve every existing local blob and metadata record.
  - **Verification:** Verified `www/idbStore.js` syntax, v1→v2 lossless cursor migration, batched `putPhotoMetaBatch()`, lazy blob reads, and 12-compound pre-seeded offline LRU cache.

- [x] **Task 2.2 — Worker Smart Placement, Keyset Delta Sync & Covering D1 Indexes**
  - **Files:** `backend/wrangler.toml`, `backend/schema.sql`, `backend/migrations/0004_sync_indexes.sql` (new), `backend/src/index.ts`
  - **Approach:** Enable `[placement] mode = "smart"` near APAC D1 + R2; add covering indexes `(user_id, updated_at, id)` on `module_entries`; replace `LIKE ? ESCAPE '\'` in `/api/compounds` and `/api/foods` with B-tree range seeks (`col >= ? AND col < ?`) + `Cache-Control: private, max-age=300`; add composite keyset cursor `(since_ts, since_id)` and combined `GET /api/sync/delta` backed by a single `DB.batch([...])`.
  - **Risks:** Additive migration only; legacy `?since=&offset=` query parameters remain backward-compatible.
  - **Verification:** Verified via `npm --prefix backend test` (`EXPLAIN QUERY PLAN` confirms `idx_compounds_iupac` and `idx_entries_sync_v2` with zero `USE TEMP B-TREE`, plus `/api/sync/delta` keyset tie-breaking returning 0 duplicates).

- [x] **Task 2.3 — Declarative Module Storage/Sync Contract & Debounced Shell Persistence**
  - **Files:** `www/storageContract.js` (new), `www/d1Sync.js`, `www/app.js`, `www/index.html`, `www/sw.js`
  - **Approach:** Centralize module/entity descriptors (`pchem`, `orgo`, `lab-scan`, `nutro`, `shell`) for merge and D1 serialization; adopt `GET /api/sync/delta` with automatic fallback to legacy 3-route pull, keyset cursors (eliminating 1 ms re-fetches), 30 s `visibilitychange` cooldown when clean, and `AbortSignal.timeout(15000/30000)`; debounce **Log → Notes** `saveState` (400 ms + flush on `blur`/`pagehide`/`visibilitychange`) and skip `syncNativeReminders()` on non-reminder edits.
  - **Risks:** Scalar cursor metadata upgrades transparently to `{ ts, id: "" }`.
  - **Verification:** Verified via `tests/shell_contract.test.mjs` (`6/6` passing) and `backend/scripts/smoke-test.mjs` (clean delta sync returns 0 rows).

- [x] **Task 2.4 — Targeted DOM Updates in PChem & Lab Scanner**
  - **Files:** `modules/pchem/src/island.ts`, `modules/lab-scan/src/island.ts`
  - **Approach:** Patch Compound Lookup results in-place (`patchCompoundResultsDom()` / `#pc-cmp-results`) inside `#pchem-root`; re-attach `mediaStream` to `#ls-video` across Lab Scanner re-renders so photo sync/filter updates never black out the live camera viewfinder.
  - **Risks:** None (internal rendering refactor).
  - **Verification:** `npm run test:pchem`, `npm run test:lab-scan`, and `npm run build` green.

---

### Phase 3 — Integrated Features & Hardening
*Goal: Connect cross-module workflows, surface sync/R2 diagnostics clearly, and establish automated backend + contract verification.*

- [x] **Task 3.1 — R2 Vault Diagnostics, Error Visibility & Deterministic Conflict Notices**
  - **Files:** `www/app.js`, `www/d1Sync.js`, `www/styles.css`
  - **Approach:** Surface `lastPhotoError` and per-photo `syncError` badges (no silent catch in `syncScanPhotos`), add R2 Vault status strip in Settings (`synced / pending / failed`, local IDB size, Worker R2 binding state, **Retry photos** button), and trigger targeted pull + `onConflictMerged` toast when LWW push reports `skipped > 0`.
  - **Risks:** None.
  - **Verification:** Verified `getVaultStats()`, `retryFailedPhotos()`, per-photo `syncError` in lightbox, and `onConflictMerged` callback wiring.

- [x] **Task 3.2 — Cross-Module Workflows (Active Run Context, Compound Presets, Photo Dossier Reports, Deep Links)**
  - **Files:** `www/app.js`, `modules/pchem/src/island.ts`, `modules/lab-scan/src/island.ts`
  - **Approach:** Honor `subRoute` in `openModuleWithPayload()` and reuse already-mounted islands via `setSubRoute()`/`receiveTransfer()`; add **+ Preset** on PChem Compound Lookup results; show active-run pill inside PChem & Lab Scanner; upgrade Printable Report (`.html`) to render structured HTML tables + attached local/R2 photo thumbnails; warn with explicit toast when Lab Scanner batch Titration/Beer-Lambert handoffs fall back to index-based axes.
  - **Risks:** None.
  - **Verification:** Verified island builds, contract round-trip (`experimentId`), and shell syntax checks.

- [x] **Task 3.3 — Automated Backend & Full-Stack Verification Suite**
  - **Files:** `backend/scripts/smoke-test.mjs` (new), `tests/shell_contract.test.mjs` (new), `backend/package.json`, `package.json`, `.github/workflows/deploy-pages.yml`
  - **Approach:** Added end-to-end backend Worker + D1 + R2 integration smoke test (`npm --prefix backend test` covering `EXPLAIN QUERY PLAN`, CORS fail-closed `403`/`204`, auth `401`, magic-byte `415`, idempotent upload/delete, `304` `If-None-Match`, `/api/sync/delta` keyset pagination, and `experimentId` round-trip) plus `node:test` shell/contract tests (`npm run test:shell`, already invoked by CI via `npm test`).
  - **Risks:** Zero extra dev dependencies required (uses native `node:test` and `wrangler dev --local`).
  - **Verification:** `npm test` (`37/37`), `npm --prefix backend test` (PASSED), `npm --prefix backend run typecheck` (0 errors), `wrangler deploy --dry-run` (OK), `npm run build` (`rev 22bcf99a69`), `npm run cap:sync` (OK).

---

## Completed Foundation History (`v1.0.0` – `v1.1.1`)
- **Phases 0–4 (`v1.0.0`):** Standalone offline-first Stoich monorepo, Capacitor 6 Android (`app.stoich.android`), local IBM Plex WOFF2 typography, Physical Chemistry island (118 elements, BigInt RREF balancer, solutions, thermodynamics, kinetics), Organic Mechanisms island (6 decks / 20 mechanisms / SVG arrows / SM-2), Lab Reading Scanner island (bundled offline ML Kit OCR + 7-segment sanitizer + replicate stats).
- **Connected Workbench & Cloudflare D1 + R2 (`v1.1.0` – `v1.1.1`):** Live Note Action Chips (`www/noteActions.js`), Experiment Runs / Lab Dossier (`Log → Runs`), Cloudflare Workers + D1 (`module_entries`, `shell_entries`, `compounds`, `food_items`) + R2 Photo Vault (`scan_photos`, `stoich-scans`), bench timer presets, and stuck blur backdrop fix. Standalone **NUTRO LK** hosted at `/nutro/`.
