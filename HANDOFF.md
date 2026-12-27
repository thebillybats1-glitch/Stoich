# Stoich — Session Handoff

**Repository:** `https://github.com/thebillybats1-glitch/Stoich` (`main` at `0b61351`, tagged `v1.1.1`, released `2026-12-27`)  
**Live PWA:** https://thebillybats1-glitch.github.io/Stoich/  
**Release:** [Stoich v1.1.1](https://github.com/thebillybats1-glitch/Stoich/releases/tag/v1.1.1) (signed `Stoich.apk`, `23.44 MB`, `versionCode 111`)  
**App ID:** `app.stoich.android` (Capacitor 6 + Java 17 + 100% Offline-First PWA)  
**Roadmap:** **Phases 0–5 + Phase E** (`v1.1.1`) and **v1.2 Phases 1–3** (Architecture Hardening, Performance & Cohesion) are **implemented and verified locally** in the current working tree (see `ROADMAP.md`). Standalone **NUTRO LK** was split out to `https://stoich-backend.thebillybats1.workers.dev/nutro/` (`thebillybats1-glitch/NUTRO`).

---

## Completed Architecture & Modules

### 1. Repository, CI/CD & Offline Delivery
- **3 Active Workflows:** `.github/workflows/deploy-pages.yml` (push to `main` → GitHub Pages), `.github/workflows/android-build.yml` (push to `main` → debug APK artifact), and `.github/workflows/release.yml` (`v*` tag → signed `Stoich.apk` release with `CHANGELOG.md` notes).
- **SHA-256 Service Worker Precache:** `scripts/generate-sw-manifest.mjs` hashes all `www/` shell files, `www/fonts/*.woff2`, and `www/modules/**` into `STOICH_BUILD_REV` (`www/precache-list.js`, `11` offline assets, rev `5448bea506`); `www/sw.js` explicitly precaches `idbStore.js`, `storageContract.js`, `d1Sync.js`, and `noteActions.js`, serves `.html/.js/.css/.json` network-first, and bypasses `/api/*` (legacy Supabase URLs/routes removed).
- **Offline Typography:** Local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 files bundled in `www/fonts/` (`99 kB` total) with `font-src 'self'` CSP — zero runtime CDN calls.

### 2. Shell, Navigation & Cross-Module Bridges (`www/`)
- **Files:** `www/index.html`, `www/styles.css`, `www/app.js`, `www/idbStore.js`, `www/storageContract.js`, `www/d1Sync.js`, `www/noteActions.js`, `www/pomodoro.js`, `www/notificationService.js`, `www/sw.js` (`www/sync.js` and all Supabase URLs/keys/CSP entries permanently removed).
- **Navigation:** 3-tab shell (**Workbench · Log · Protocol**) with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Runs / Score; `Protocol`: Habits / Tasks / Timers).
- **Connected Lab Workbench (Phases A, C, E, F):**
  - **Live Note Action Chips (`www/noteActions.js`):** Debounced 250 ms offline detector beneath **Log → Notes** surfacing one-tap chips to jump to PChem Buffer/pH, Titration, Beer-Lambert, Molarity, Dilution, Equation Balancer, Formula MW, Orgo decks, or Protocol timers.
  - **Experiment Runs / Lab Dossier (`Log → Runs`):** Backward-compatible `state.experiments` + `state.settings.activeExperimentId` (+ optional `experimentId` on `lab.readings` and `pchem.pinnedCalcs`), compact **Active run** selector bar on Workbench, and exports: **Copy Lab Report** (Markdown), **Printable Report** (`.html` print-to-PDF), and **Share `.json`** run bundle.
  - **Phase E & v1.2 — IndexedDB v2 + Unified Contract + R2 Photo Vault (`www/idbStore.js`, `www/storageContract.js`, `www/d1Sync.js`, `modules/lab-scan/`, `www/app.js`):** IndexedDB v2 (`stoich_scan_photos_v1`) splits lightweight `photo_meta` from lazy-loaded `photo_blobs` (lossless v1→v2 cursor migration) and adds `compounds_cache` (500-entry LRU pre-seeded with 12 core lab compounds). `StoichContract` unifies merge/serialization across `pchem`, `orgo`, `lab-scan`, `nutro`, and `shell` with composite `{ ts, id }` keyset cursors and lossless `experimentId` round-tripping. Settings displays an R2 Vault status strip (`synced / pending / failed`, IDB size, R2 availability, **Retry photos** button), lightbox surfaces per-photo `syncError`, and LWW push skips trigger an automatic pull + `onConflictMerged` toast.
  - **Bench Timer Presets & Dossier Reports:** `5m Reflux`, `15m Incubate`, `30m Hold`, and `60m Cool` inside **Protocol → Timers**, plus `startLabTimer()` bridge helper; Printable Report (`.html`) renders structured HTML tables with embedded local/R2 photo thumbnails; Active Run context pill shown in PChem and Lab Scanner.
- **Web Landing Page (`#landing-view` in `www/index.html`, `www/styles.css`, `www/app.js`):** Cohesive dark graphite & phosphor-emerald landing experience with subtle animated Resonance & Orbital SVG + curved electron arrow + floating periodic tiles (`C`, `Cu`, `O`, `S`) + animated titration Veq micro-curve (with `prefers-reduced-motion` support), interactive 3-module Workbench Preview (`Physical Chemistry`, `Organic Mechanisms`, `Lab Scanner`), direct module launch cards, 4 offline/privacy pillars, 6-item `<details>` FAQ accordion, and GitHub Contact & Private Bug Reporting (`security/advisories/new`, public issues, maintainer profile, and one-click copy link).

### 3. Three Built Chemistry Islands (`modules/*` → `www/modules/*`)
1. **Physical Chemistry (`modules/pchem/` — `16/16` Vitest, `29.01 kB` JS gz):**
   - Hardened 118-element IUPAC nested/hydrate parser (length/depth/atom caps + decimal subscripts `Fe1.5O2`/`YBa2Cu3O6.9`), bounded exact `BigInt` RREF equation balancer, limiting reagent & yield with **Lab Readings actual-yield mass picker**, dilution/molarity/molality/ppm & Henderson-Hasselbalch buffers, **exact quadratic acid-base pH** (`estimatePKw(tempC)`), **Titration Curve Analyzer** (`ΔpH/ΔV`, $V_{eq}$, half-eq $pK_a$ SVG plot), **Beer-Lambert OLS Calibration** ($R^2$, unknown solver SVG plot), Gibbs/Equilibrium/0th–2nd-order kinetics SVG curves + **Start $t_{1/2}$ Timer**, Arrhenius, **D1 Compound Lookup** with targeted DOM patching, offline IDB cache badge, **+ Preset** save button, Active Run pill, complete Pin replay (`acid_base`, `titration`, `beer_lambert`), and full typed `receiveTransfer()`.
2. **Organic Mechanisms (`modules/orgo/` — `7/7` Vitest, `22.29 kB` JS gz):**
   - 20 validated mechanisms across 6 decks (`SN2`, `SN1`, `E2`, `E1`, Alkene Addition incl. $1e^-$ radical HBr, EAS), `360×240` SVG curved-arrow canvas, Watch/Practice/Exam modes (with 480px responsive mode bar), SM-2 spaced repetition, `receiveTransfer({ deckId, reactionId })`, and **Add to Protocol** SM-2 due-card button.
3. **Lab Reading & Note Scanner (`modules/lab-scan/` + `android/.../LabOcrPlugin.java` — `8/8` Vitest, `13.59 kB` JS gz):**
   - Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, **`Meter / Display`** 7-segment LCD sanitizer + linear-time **`Lab Note → Actions`** multi-line parser (`parseLabNoteText`), live camera stream re-attachment across re-renders, Active Run pill, ROI snapshot / file-picker photo attachment to readings and today's lab note, replicate stats (`n`, mean ± SD, `%RSD`), unit-aware **Send to PChem →**, session batch **Titration / Beer-Lambert** handoffs (with fallback axis warnings), and CSV/Markdown/Lab Note exports.

---

## Cloudflare Backend Status (`backend/`)
- **Live Worker:** `https://stoich-backend.thebillybats1.workers.dev` (**deployed & verified live** with Smart Placement, `BUCKET = stoich-scans`, `0004_sync_indexes.sql` remote migration, `/api/scans`, `/api/sync/delta`, and v1.2 CORS/auth/R2 guardrails)
- **Hosted `/nutro/`:** `https://stoich-backend.thebillybats1.workers.dev/nutro/` (`[assets]` in `backend/wrangler.toml`; `200 OK`)
- **R2 Bucket:** `stoich-scans` **live & bound** (`location: APAC`, `storage_class: Standard`, `jurisdiction: default`, binding `BUCKET` enabled in `backend/wrangler.toml` + `worker-configuration.d.ts`)
- **D1 Database:** `stoich-db` (`5a073788-5bbd-45fc-b2df-620e05a345b5`, region `APAC`, `6` app tables)
  - Tables: `compounds`, `food_items`, `module_entries`, `scan_assets`, `shell_entries` (`0002_shell_entries.sql`), `scan_photos` (`0003_scan_vault.sql`), plus covering keyset indexes `idx_entries_sync_v2` / `idx_entries_module_v2` (`backend/migrations/0004_sync_indexes.sql`, applied locally & remotely).
- **Auth, CORS & R2 Cost Guardrails:** Constant-time `X-API-Key` auth, optional `ALLOWED_USER_IDS` allowlist, fail-closed exact-match `resolveAllowedOrigin()` (`403` + `Vary: Origin` on disallowed `OPTIONS`, `Expose-Headers: ETag`), magic-byte JPEG/PNG/WebP validation (`415`), per-user R2 quotas (`MAX_USER_SCANS = 200`, `MAX_USER_SCAN_BYTES = 104857600`), orphan R2 rollback on D1 failure, idempotent `POST` (`skipped_stale`) & `DELETE` (`already_deleted`), conditional `GET` (`If-None-Match` → `304`), `Content-Security-Policy: default-src 'none'; sandbox` on image streams, 15 s `/api/health` cache, and bounded request/payload sizes (`256 KB` batch / `32 KB` entry).
- **Performance & Delta Sync Routes (`backend/src/index.ts`, `backend/src/schemas.ts`):** Combined 1-RTT `GET /api/sync/delta` (`DB.batch([...])`) with composite `(since_ts, since_id)` keyset pagination, B-tree range seeks (`col >= ? AND col < ?`) + `Cache-Control: private, max-age=300` on `/api/compounds` and `/api/foods`, `experimentId` schema support, and full `/api/scans` R2 vault routes.
- **Full-App Sync (`www/idbStore.js`, `www/storageContract.js`, `www/d1Sync.js`):** 1-RTT `/api/sync/delta` (with legacy 3-route fallback), composite keyset cursors, 30 s `visibilitychange` cooldown when clean, `AbortSignal.timeout(15000/30000)`, conditional `If-None-Match` photo fetch, IDB v2 (`photo_meta` / `photo_blobs` / `compounds_cache`), `retryFailedPhotos()`, `getVaultStats()`, and automatic conflict pull + `onConflictMerged` notification.

---

## Verification & Release Snapshot (`2026-12-27`)
- **Recent Commits (`main`):**
  - `0b61351` — `chore(release): bump Android version to v1.1.1 (111) and update changelog` (tagged `v1.1.1`)
  - `c896f21` — `feat: add Phase E R2 photo vault and fix stuck blur backdrop`
  - `dbe3188` — `chore(deps): allow required npm install scripts`
  - `b4f053b` — `docs: update HANDOFF.md for Stoich v1.1.0`
- **v1.2 Phases 1–3 + Landing Page Polish Completed (`2026-12-27`):**
  - **Phase 1:** Fixed PChem `setNestedField()`, Enter-to-run, Pin replay (`acid_base`, `titration`, `beer_lambert`), and 360px overflow; hardened `formula.ts`, `balancer.ts`, `www/noteActions.js`, and `modules/lab-scan/src/engine/parser.ts` (bounds, decimal subscripts, linear-time regexes); hardened backend CORS (`403`/`204`), magic-byte validation (`415`), R2 quotas (`200`/`100 MB`), orphan rollback, idempotent `POST`/`DELETE`, `304` `If-None-Match`, 15 s `/api/health` cache, and `experimentId` sync; stripped Supabase completely (`www/sync.js` deleted, `*.supabase.co` removed from CSP), removed Habit/Routine Icon row, masked `#d1-api-key`, wired `#log/runs`, fixed `addProtocolTask()`, validated image data URLs, and hashed shell files in `scripts/generate-sw-manifest.mjs`.
  - **Phase 2:** Added `www/idbStore.js` (IDB v2 splitting `photo_meta` / `photo_blobs` / 12-compound pre-seeded `compounds_cache`), `www/storageContract.js` (unified module/shell contract + `{ ts, id }` cursors), `backend/migrations/0004_sync_indexes.sql`, Smart Placement, B-tree range prefix seeks + `max-age=300` caching, 1-RTT `GET /api/sync/delta`, debounced Lab Notes saves (`400 ms` + flush, `{ skipReminders: true }`), targeted PChem DOM updates, and Lab Scanner camera stream preservation.
  - **Phase 3:** Added R2 Vault diagnostics strip + **Retry photos** button in Settings, per-photo `syncError` in lightbox, `onConflictMerged` conflict notices, Active Run pill in PChem & Lab Scanner, **+ Preset** on Compound Lookup, structured HTML Printable Dossier with embedded photo thumbnails, island reuse on `openModuleWithPayload(subRoute)`, batch handoff axis warnings, `tests/shell_contract.test.mjs`, and `backend/scripts/smoke-test.mjs`.
  - **Landing Page UI/UX Polish:** Added animated Resonance & Orbital chemistry stage, floating periodic tiles, titration curve micro-widget, interactive 3-module Workbench Preview, 6-item FAQ accordion, and GitHub Private Bug Reporting / Contact section; visually verified via `helium-devtools` MCP at `1280×900` and `390×844` (zero console errors, zero horizontal overflow).
- **Full Verification Results (`2026-12-27`):**
  - `npm test`: **`37/37` passing** (`16` PChem + `7` Orgo + `8` Lab Scanner + `6` Shell/Contract).
  - `npm --prefix backend test`: **PASSED** (`EXPLAIN QUERY PLAN` verifies `idx_compounds_iupac` & `idx_entries_sync_v2` with zero `USE TEMP B-TREE`; verified CORS, auth, range search, `/api/sync/delta`, magic-byte `415`, `201`/`200 skipped_stale`, `304`, cross-user `404`, and idempotent `DELETE`).
  - **Live Worker Verification (`https://stoich-backend.thebillybats1.workers.dev`):** `GET /api/health` → `200`, disallowed `OPTIONS` → `403` + `Vary: Origin`, allowed `OPTIONS` → `204` + `ACAO` + `Expose-Headers: ETag`, unauth `/api/compounds`, `/api/sync/delta`, `/api/scans` → `401`, `/nutro/` → `200`.
  - `npm run build`: **green** (`rev 5448bea506`, `11` offline assets); `node --check` on all 6 `www/*.js` files **green**; `npm run cap:sync` **green**; `grep -rin supabase www/` → **0 matches**.
- **Live Verification (`helium-devtools` MCP on `https://thebillybats1-glitch.github.io/Stoich/`):**
  - Landing page visually confirmed sharp with zero blur overlay & zero console errors (`#nav-switcher-backdrop` & `#nav-switcher-popover` both `display: none`).
  - Verified **Workbench**, **Log → Notes** (`Attached photos (R2 vault)`), and **Settings → Full-App Sync (Cloudflare D1 + R2)** modal open/close cleanly.
  - `helium-devtools` MCP re-registered in `~/.gemini/config/mcp_config.json` (dedicated profile `~/.cache/chrome-devtools-mcp/helium-profile` pointing at `/usr/bin/helium`).
- **GitHub Release (`v1.1.1`):** `Stoich.apk` (`23.44 MB`, `versionCode 111`) confirmed published at `https://github.com/thebillybats1-glitch/Stoich/releases/tag/v1.1.1`.

---

## Remaining Optional Items
1. *(Optional single-owner lock-down)* Set `ALLOWED_USER_IDS` in `backend/wrangler.toml` to your personal `X-User-Id` and re-run `cd backend && npm run deploy` if you want to restrict D1/R2 strictly to your own user ID(s).
2. **Tag `v1.2.0`** (after bumping Android `versionCode`/`versionName` & `CHANGELOG.md`) when ready to cut a new signed `Stoich.apk` GitHub Release.
3. **Configure D1 `API_KEY` on devices:** Open **Settings → Full-App Sync (Cloudflare D1 + R2)** on Web PWA and `Stoich.apk`, paste the Worker `API_KEY` secret, tap **Test**, then **Save D1**.
