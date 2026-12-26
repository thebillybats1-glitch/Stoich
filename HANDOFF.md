# Stoich — Session Handoff

**Repository:** `https://github.com/thebillybats1-glitch/Stoich` (`main` pushed at `c4fd2f8`, tagged `v1.0.0`, released `2026-12-26`)  
**Live PWA:** https://thebillybats1-glitch.github.io/Stoich/  
**Release:** [Stoich v1.0.0](https://github.com/thebillybats1-glitch/Stoich/releases/tag/v1.0.0) (signed `Stoich.apk`, `24.91 MB`)  
**App ID:** `app.stoich.android` (Capacitor 6 + Java 17 + Offline-First PWA)  
**Roadmap:** All **Phases 0–4** complete + full 9-pass **`/unslop`** overhaul + **ColdStart One UI-inspired pre-release polish**, custom molecular balance icons/splash screens, WCAG AA contrast & form-label accessibility verified in live Chrome (`1280×840` & `390×844`) and synced to Android.

---

## Completed Architecture & Modules

### 1. Repository, CI/CD & Offline Delivery
- **Colombo Retail Price Agent:** `agent/` (`price_agent.py`, `unit_normalizer.py`, `retailers/{keells,cargills,arpico}.py`, `test_normalizer.py`) + `.github/workflows/update_prices.yml` chaining `.github/workflows/deploy-pages.yml`.
- **Android CI & Releases:** `.github/workflows/android-build.yml` and `.github/workflows/release.yml` (tags `v*` publish signed `Stoich.apk`).
- **SHA-256 Service Worker Precache:** `scripts/generate-sw-manifest.mjs` generates `www/precache-list.js` covering both `www/fonts/*.woff2` and `www/modules/**` (`14` offline assets, current rev `974e03164c`).
- **Offline Typography:** Local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 files bundled in `www/fonts/` (`99 kB` total) with `font-src 'self'` in `www/index.html` CSP — zero runtime CDN calls.

### 2. Shell, Navigation & Design System (`www/`)
- **Files:** `www/index.html`, `www/styles.css`, `www/app.js`, `www/sync.js`, `www/pomodoro.js`, `www/notificationService.js`, `www/sw.js`.
- **Design Direction (`ColdStart One UI-inspired + exact, quiet, analytical`):**
  - Calibrated dark-bench graphite ramp (`#0E0F12` / `#121417` / `#181A1F` / `#22252B`, quiet One UI hairlines `5.5%` / `11%`, `#EDEFF3` / `#9DA4B0` / `#878F9D` text meeting WCAG AA `≥ 4.5:1`) with a single phosphor-emerald accent (`#34C38F`) and toned semantic warning (`#D99B38`) / danger (`#E05A5F`).
  - ColdStart One UI-inspired soft-squircle & pill geometry across shell and all 4 chemistry islands (`24px` bottom-sheet modals with mobile grab handles & landing containers, `22px` cards, `18px` tiles, `14px` inputs/rows, `10px` badges, `999px` pill nav items, segmented controls, buttons, and circular icon buttons), weights `400–600`, tabular numerals, zero leftover gold/coral accents, and `:where(...)` zero-specificity button reset.
  - Brand assets & accessibility: Applied the Stoich molecular balance artwork across `resources/icon.png`, `www/icon-{180,192,512}.png`, topbar/landing/auth brand marks, all Android `mipmap-*` adaptive/legacy icons (`ic_launcher.xml` / `ic_launcher_round.xml`), and dark graphite `drawable*/splash.png` screens; removed leftover `icontick.png`, synced `www/manifest.json` (`#121417`), and fixed all form `<label for>` / `aria-label` associations across shell + modules.
- **Navigation & Routing:**
  - 4-tab bar ordered **Workbench · Log · Protocol · Solver** with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Score; `Protocol`: Habits / Tasks / Timers).
  - Sidebar brand stays permanently `Stoich` while topbar breadcrumb + `document.title` reflect the active view; direct hash navigation (`#solver`, `#workbench`, `#protocol`, `#log`) auto-dismisses `#landing-view`.
- **Landing & Auth:**
  - Landing hero features 1 primary + 1 secondary action over a real coded NUTRO LK `2 · Lunch` ledger + Bioavailability Assay preview and a 2×2 `.lp-grid`.
  - Matte graphite Auth screen with the Stoich molecular balance icon (`./icon-192.png`, zero radial glow or ColdStarter leftovers).
- **Sync & Migration:** Isolated Supabase `stoich_sync` table, Schema v2 `state.modules.{nutro,pchem,orgo,lab}` deterministic merge, and ColdStarter JSON backup import migration.

### 3. Four Built Chemistry Islands (`modules/*` → `www/modules/*`)
1. **NUTRO LK (`modules/nutro/`):** HiGHS WASM MILP solver over 83 Sri Lankan foods, interactive `Constraints` strip (`BioavailabilityStatusStrip.tsx`), Solver-to-Protocol modal (`ProtocolBridgeModal.tsx`, emoji-free deterministic `nutro_rule_*` habits), right-aligned `ControlBar.tsx`, ruled `MealPlanGrid.tsx` (`Rs. · kcal` separators), collision-free `NutrientBarsCard.tsx` with 3-column guardrails, and `stoich_nutro_static_v1` IndexedDB cache (`16/16` Vitest passing, `151.99 kB` JS gzip).
2. **Physical Chemistry (`modules/pchem/`):** 118-element IUPAC nested/hydrate parser, exact BigInt RREF equation balancer, solutions/Henderson-Hasselbalch buffers, Gibbs/Equilibrium/0th–2nd-order SVG kinetics curve (`svg_curve.ts`) & Arrhenius, pill segmented tab bar (`role="tab"` + `aria-selected`), dark graphite readout cards with `3px` emerald rule, and right-aligned numeric tables (`11/11` Vitest passing, `21.19 kB` JS gzip).
3. **Organic Mechanisms (`modules/orgo/`):** 20 validated mechanisms across 6 decks (`SN2`, `SN1`, `E2`, `E1`, Alkene Addition incl. 1e⁻ radical HBr, EAS), `360×240` SVG canvas (`svg_canvas.ts`) with collision-free formal-charge placement away from lone pairs, clean dashed forming-bond reticle, SVG chemical subscripts (`CH₃`), compact 1-row header, Watch/Practice/Exam modes, and SM-2 (`7/7` Vitest passing, `22.05 kB` JS gzip).
4. **Lab Reading Scanner (`modules/lab-scan/` + `android/.../LabOcrPlugin.java`):** Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, 7-segment LCD parser, single primary CTA (`Log reading`) in web fallback mode, IBM Plex Sans prose inputs vs IBM Plex Mono numeric inputs, session replicate stats (`n`, mean ± SD, %RSD), **Send to PChem**, and CSV/Markdown/Lab Note exports hidden when empty (`4/4` Vitest passing, `7.65 kB` JS gzip).

---

## Verification Snapshot
- **Unit Tests:** `38/38` Vitest passing (`16` NUTRO + `11` PChem + `7` Orgo + `4` Lab Scanner) + `6/6` Python normalizer tests (`agent/test_normalizer.py`).
- **Builds & Sync:** `npm run build` + `npx cap sync android` passed cleanly (`0` TypeScript errors, `14` precached offline assets in `www/precache-list.js`, rev `974e03164c`).
- **Live Browser QA:** Verified in Chrome across desktop (`1280×840`) and mobile (`390×844`) — Landing, NUTRO LK Solver (`HiGHS WASM`), Save to Protocol modal, Workbench Hub, PChem, Orgo, Lab Scanner, Protocol, Log, and Settings bottom-sheet modal all passed (`0` console/JS/CSP errors, `61/61` network requests `200 OK` incl. `icon-192.png` + all 5 local IBM Plex WOFF2 fonts, `0` unlabeled form controls).
- **Docs & Icons:** `CHANGELOG.md` (dated `2026-12-26`), `README.md` (updated with all 4 chemistry modules, test counts, CI/CD table, ColdStarter migration note, and exact `thebillybats1-glitch/Stoich` URLs), `www/manifest.json`, and all web + Android launcher/splash icons synced and visually verified.
- **GitHub Cleanup & CI/CD (`2026-12-26`):**
  - Deleted old ColdStart/ColdStarter releases & tags (`v1.3.0`–`v1.5.0`), deleted old `feat/capacitor-android` branch, deleted all `11` historical `Build iOS App (.ipa)` workflow runs (only the 4 Stoich workflows remain), and force-replaced `main` with `c4fd2f8` (208 Stoich files; `HANDOFF.md` kept local/untracked).
  - Updated repo description & homepage (`https://thebillybats1-glitch.github.io/Stoich/`), and fixed URL casing in `www/index.html` and `www/app.js`.
  - `Deploy GitHub Pages` (`51836917404`): **success** (`200 OK` live).
  - `Build Android APK` (`51836917365`): **success**.
  - `Publish GitHub Release` (`51836923307`): **success** — reused existing `ANDROID_KEYSTORE_*` secrets to sign & publish `Stoich.apk` (`24.91 MB`).
- *(Note: use `npm.cmd` / `npx.cmd` in Windows PowerShell 5.1 on this machine since `npm.ps1` is blocked by execution policy.)*

---

## Cloudflare Backend Status (`backend/`)
- **Live Worker:** `https://stoich-backend.thebillybats1.workers.dev` (Version `710ae486-e8ea-47e5-8f08-afa1a5936019`, `$0` tier)
- **Hosted `/nutro/`:** `https://stoich-backend.thebillybats1.workers.dev/nutro/` (static assets via `[assets]` in `backend/wrangler.toml`; `NUTRO LK` removed from Stoich app/APK)
- **D1 Database:** `stoich-db` (`5a073788-5bbd-45fc-b2df-620e05a345b5`, region `APAC`, migrated & seeded)
- **Auth Secret:** `API_KEY` set on production Worker (unauthenticated `/api/compounds` and `/api/entries` return `401 Unauthorized`)
- **CORS Hardening:**
  - Live-verified deployment on `https://stoich-backend.thebillybats1.workers.dev` (`Vary: Origin` on `GET` and `OPTIONS`, `X-API-Key` and `X-User-Id` included in `Access-Control-Allow-Headers`)
  - 3 allowed origins in `backend/wrangler.toml`: `https://thebillybats1-glitch.github.io`, `https://stoich-backend.thebillybats1.workers.dev`, and `https://localhost`
  - Fail-closed `resolveAllowedOrigin()` in `backend/src/index.ts` (omits `Access-Control-Allow-Origin` for unlisted origins) and synced `backend/worker-configuration.d.ts` via `wrangler types`
  - Local dev note: override `ALLOWED_ORIGIN` in gitignored `backend/.dev.vars` when testing a local frontend against `wrangler dev`
- **D1 Sync Wired (`backend/` + `www/d1Sync.js`):**
  - Extended `backend/src/schemas.ts` with lossless `module_id:entry_type` schemas for `pchem`, `orgo`, `lab-scan`, and `nutro` (while keeping legacy lab-log seed schemas valid)
  - Added `, id ASC` tie-breaker to `GET /api/entries` ordering in `backend/src/index.ts` for deterministic pagination across same-ms timestamps
  - Added `www/d1Sync.js` (`window.StoichD1`), wired CSP `connect-src` in `www/index.html`, SW precache/bypass in `www/sw.js`, and **Module Sync (Cloudflare D1)** card in Settings (`www/app.js`)
  - Synced to Android (`npx cap sync android`) — configure `API_KEY` in Settings → Module Sync (Cloudflare D1) on device to activate

---

## Remaining Manual / Next-Session Items
1. **Supabase `stoich_sync` table:** Run the SQL table + RLS policy snippet from `README.md` in the Supabase SQL Editor (if not already provisioned).
