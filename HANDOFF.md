# Stoich — Session Handoff

**Repository:** `https://github.com/thebillybats1-glitch/Stoich` (`main` at `633726f`, tagged `v1.1.0`, released `2026-12-26`)  
**Live PWA:** https://thebillybats1-glitch.github.io/Stoich/  
**Release:** [Stoich v1.1.0](https://github.com/thebillybats1-glitch/Stoich/releases/tag/v1.1.0) (signed `Stoich.apk`, `23.44 MB`)  
**App ID:** `app.stoich.android` (Capacitor 6 + Java 17 + 100% Offline-First PWA)  
**Roadmap:** **Phases 0–5** complete (Connected Lab Workbench + Full Cloudflare D1 Sync + `v1.1.0` polished README/release). Standalone **NUTRO LK** was split out to `https://stoich-backend.thebillybats1.workers.dev/nutro/` (`thebillybats1-glitch/NUTRO`).

---

## Completed Architecture & Modules

### 1. Repository, CI/CD & Offline Delivery
- **3 Active Workflows:** `.github/workflows/deploy-pages.yml` (push to `main` → GitHub Pages), `.github/workflows/android-build.yml` (push to `main` → debug APK artifact), and `.github/workflows/release.yml` (`v*` tag → signed `Stoich.apk` release with `CHANGELOG.md` notes).
- **SHA-256 Service Worker Precache:** `scripts/generate-sw-manifest.mjs` generates `www/precache-list.js` covering `www/fonts/*.woff2` and `www/modules/**` (`11` offline assets, rev `45d6f5a72a`); `www/sw.js` explicitly precaches `d1Sync.js` and `noteActions.js` and bypasses `/api/*`, `/auth/v1/`, and `/rest/v1/`.
- **Offline Typography:** Local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 files bundled in `www/fonts/` (`99 kB` total) with `font-src 'self'` CSP — zero runtime CDN calls.

### 2. Shell, Navigation & Cross-Module Bridges (`www/`)
- **Files:** `www/index.html`, `www/styles.css`, `www/app.js`, `www/sync.js`, `www/d1Sync.js`, `www/noteActions.js`, `www/pomodoro.js`, `www/notificationService.js`, `www/sw.js`.
- **Navigation:** 3-tab shell (**Workbench · Log · Protocol**) with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Runs / Score; `Protocol`: Habits / Tasks / Timers).
- **Connected Lab Workbench (Phases A, C, F):**
  - **Live Note Action Chips (`www/noteActions.js`):** Debounced 250 ms offline detector beneath **Log → Notes** surfacing one-tap chips to jump to PChem Buffer/pH, Titration, Beer-Lambert, Molarity, Dilution, Equation Balancer, Formula MW, Orgo decks, or Protocol timers.
  - **Experiment Runs / Lab Dossier (`Log → Runs`):** Backward-compatible `state.experiments` + `state.settings.activeExperimentId` (+ optional `experimentId` on `lab.readings` and `pchem.pinnedCalcs`), compact **Active run** selector bar on Workbench, and exports: **Copy Lab Report** (Markdown), **Printable Report** (`.html` print-to-PDF), and **Share `.json`** run bundle.
  - **Bench Timer Presets:** `5m Reflux`, `15m Incubate`, `30m Hold`, and `60m Cool` inside **Protocol → Timers**, plus `startLabTimer()` bridge helper.
- **Design System:** Dark graphite surfaces (`#0E0F12` / `#121417` / `#181A1F` / `#22252B`), phosphor-emerald accent (`#34C38F`), toned warning (`#D99B38`) / danger (`#E05A5F`), soft-squircle One UI-inspired geometry, tabular numerals, WCAG AA contrast (`≥ 4.5:1`), and custom molecular balance web/Android icons and dark splash screens.

### 3. Three Built Chemistry Islands (`modules/*` → `www/modules/*`)
1. **Physical Chemistry (`modules/pchem/` — `15/15` Vitest, `27.58 kB` JS gz):**
   - 118-element IUPAC nested/hydrate parser, exact `BigInt` RREF equation balancer, limiting reagent & yield with **Lab Readings actual-yield mass picker**, dilution/molarity/molality/ppm & Henderson-Hasselbalch buffers, **exact quadratic acid-base pH** (`estimatePKw(tempC)`), **Titration Curve Analyzer** (`ΔpH/ΔV`, $V_{eq}$, half-eq $pK_a$ SVG plot), **Beer-Lambert OLS Calibration** ($R^2$, unknown solver SVG plot), Gibbs/Equilibrium/0th–2nd-order kinetics SVG curves + **Start $t_{1/2}$ Timer**, Arrhenius, **D1 Compound Lookup** with offline cache, and full typed `receiveTransfer()`.
2. **Organic Mechanisms (`modules/orgo/` — `7/7` Vitest, `22.29 kB` JS gz):**
   - 20 validated mechanisms across 6 decks (`SN2`, `SN1`, `E2`, `E1`, Alkene Addition incl. $1e^-$ radical HBr, EAS), `360×240` SVG curved-arrow canvas, Watch/Practice/Exam modes, SM-2 spaced repetition, `receiveTransfer({ deckId, reactionId })`, and **Add to Protocol** SM-2 due-card button.
3. **Lab Reading & Note Scanner (`modules/lab-scan/` + `android/.../LabOcrPlugin.java` — `7/7` Vitest, `11.99 kB` JS gz):**
   - Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, **`Meter / Display`** 7-segment LCD sanitizer + **`Lab Note → Actions`** multi-line parser (`parseLabNoteText`), replicate stats (`n`, mean ± SD, `%RSD`), unit-aware **Send to PChem →**, session batch **Titration / Beer-Lambert** handoffs, and CSV/Markdown/Lab Note exports.

---

## Cloudflare Backend Status (`backend/`)
- **Live Worker:** `https://stoich-backend.thebillybats1.workers.dev` (Version `d6f676ff-6bcf-447f-b86a-2bf2db707c0c`, `$0` tier)
- **Hosted `/nutro/`:** `https://stoich-backend.thebillybats1.workers.dev/nutro/` (`[assets]` in `backend/wrangler.toml`; `200 OK`)
- **D1 Database:** `stoich-db` (`5a073788-5bbd-45fc-b2df-620e05a345b5`, region `APAC`, `num_tables: 5`, `0.10 MB`)
  - Tables: `compounds`, `food_items`, `module_entries`, `scan_assets`, **`shell_entries`** (`backend/migrations/0002_shell_entries.sql` applied locally & remotely)
- **Auth & CORS:** Constant-time `X-API-Key` auth (`401` verified on `/api/entries` & `/api/shell`), exact-match `resolveAllowedOrigin()` allowlist (`https://thebillybats1-glitch.github.io`, `https://stoich-backend.thebillybats1.workers.dev`, `https://localhost`), `, id ASC` pagination tie-breaking.
- **Full-App Sync (`www/d1Sync.js`):** Delta-syncs both `module_entries` (`pchem`, `orgo`, `lab-scan`, `nutro`) and `shell_entries` (`setting`, `habit`, `todo`, `routine`, `reminder`, `journal`, `experiment`) with canonical scoped IDs, 1 ms cursor overlap, chunked `<= 50` batches, offline `/api/compounds` cache (`stoich_compounds_cache_v1`), and `getDirtySummary()` pending counts in **Settings → Full-App Sync (Cloudflare D1)**.

---

## Verification & Release Snapshot (`2026-12-26`)
- **Recent Commits (`main`):**
  - `633726f` — `docs: polish README and add v1.1.0 changelog notes` (tagged `v1.1.0`)
  - `337e595` — `feat: implement Connected Lab Workbench (Phases A-D, F)`
  - `1200c34` — `feat: wire Cloudflare D1 delta sync across backend and Stoich app`
  - `8fefa49` — `fix(backend): enforce exact-match CORS origin allowlist`
- **Tests & Builds:** `29/29` Vitest passing (`15` PChem, `7` Orgo, `7` Lab Scanner), `npm.cmd run build` green (`rev 45d6f5a72a`), `backend` `tsc --noEmit` green, `node --check` green on `d1Sync.js`, `noteActions.js`, `app.js`, and `sw.js`, and `npx.cmd cap sync android` succeeded.
- **Live Worker Checks:** `/api/health` → `200`, `/api/shell?since=0` → `401`, `/api/entries?since=0` → `401`, `/nutro/` → `200`.
- **GitHub Actions (`v1.1.0`):**
  - `Deploy GitHub Pages` (`51931697573`): **success**
  - `Build Android APK` (`51931697631`): **success**
  - `Publish GitHub Release` (`51931704080`): **success** — `Stoich.apk` (`23.44 MB`) published at `releases/tag/v1.1.0`.
- *(Note: use `npm.cmd` / `npx.cmd` in Windows PowerShell 5.1 on this machine since `npm.ps1` is blocked by execution policy.)*

---

## Remaining Optional / Next-Session Items
1. **Configure D1 `API_KEY` on devices:** Open **Settings and sync → Full-App Sync (Cloudflare D1)**, enter the Worker `API_KEY` secret, tap **Test**, then **Save D1**.
2. **Phase E — Optional R2 Photo Vault (`scan_assets`):** Enable the `stoich-scans` R2 bucket in `backend/wrangler.toml`, add authenticated upload/fetch routes, and attach compressed OCR photo thumbnails to lab readings/notes (if desired).
3. **Optional Supabase `stoich_sync` table:** Run the SQL table + RLS snippet from `README.md` in Supabase if you also want secondary Supabase sync alongside Cloudflare D1.
