# Changelog

All notable changes to **Stoich** are documented in this file.

## [v1.1.2] — 2026-12-27 — Mobile Layout, Overflow & Sync Modal Fixes

### Highlights
* **Workbench (Stoich Tab) overflow fix (`modules/pchem/`, `www/styles.css`):** Resolved implicit CSS Grid blowout across `#pchem-root`, `.pc-card`, `.pc-grid-2`, `.pc-field`, and `.pc-result`, wrapped the molar mass table in a horizontally scrollable `.pc-table-wrap`, kept `IUPAC 118` and `Lookup`/`Parse` buttons single-line with `shrink-0`, and compacted the 4-tab `.pc-tabs` strip for `360px–412px` viewports.
* **Log View wrapping & card overflow (`www/styles.css`):** Updated `.stoich-seg-bar` from a fixed 3-column grid to a single-row scrollable flex strip so `Notes`, `Readings`, `Runs`, and `Score` stay on one line, switched `.mood-row` to a 3-column mobile grid (`<= 480px`) so all 5 session state buttons fit cleanly without clipping or truncation, and refined `.date-strip` edge-to-edge scrolling.
* **Settings & Full-App Sync modal (`www/styles.css`, `www/app.js`):** Constrained `.modal-sheet` to `max-height: 85dvh` with `overflow-y: auto` and safe-area bottom padding, prevented the `Not configured` status badge from wrapping, and stacked `Local JSON backup` above a 2-column `Load .json` / `Save .json` row and compact 3-column `Export JSON` / `Merge` / `Overwrite` row.
* **Android Version Bump:** Incremented `versionCode` to `112` (`versionName "1.1.2"`) for seamless in-place upgrade over `v1.1.1`.

## [v1.1.1] — 2026-12-27 — Stuck Blur Overlay Fix & Phase E R2 Photo Vault

### Highlights
* **Fixed full-screen blurred overlay bug:** Added missing `.nav-switcher-backdrop.hidden` / `.nav-switcher-popover.hidden` rules and a global `.hidden { display: none !important; }` safety rule in `www/styles.css` so the landing page and main app shell are no longer stuck behind the quick-switcher backdrop.
* **Phase E — R2 Photo Vault (`backend/`, `www/d1Sync.js`, `modules/lab-scan/`, `www/app.js`):** Added `stoich-scans` R2 binding, `scan_photos` D1 migration (`0003_scan_vault.sql`), authenticated `/api/scans` upload/list/fetch/delete routes, offline IndexedDB photo vault with client-side compression (`≤ 960 px` + `≤ 160 px` thumbnails), reading & lab note thumbnail strips, and lightbox viewer modal.
* **Android Version Bump:** Incremented `versionCode` to `111` (`versionName "1.1.1"`) for seamless in-place upgrade over `v1.1.0`.

## [v1.1.0] — 2026-12-26 — Connected Lab Workbench & Full Cloudflare D1 Sync

### Highlights
* **Smart Lab Note Scanner (`modules/lab-scan/`):** Added **`Lab Note → Actions`** mode alongside `Meter / Display` 7-segment OCR with multi-line detection for Buffer/pH (auto-matched to 13 lab buffers + temperature), titration `(mL, pH)` tables, Beer-Lambert calibration series + unknowns, molarity prep, dilutions, equations, formulas, durations, TODO tasks, and Orgo mechanism hints. Added session-level batch handoffs to PChem Titration & Beer-Lambert curves.
* **Analytical Chemistry Upgrade (`modules/pchem/`):** Added exact quadratic **Strong/Weak Acid-Base pH** solver with temperature-adjusted $pK_w(T)$, **Titration Curve Analyzer** ($\Delta\text{pH}/\Delta V$ equivalence point $V_{eq}$ & interpolated half-eq $pK_a$ SVG plot), **Beer-Lambert OLS Calibration** ($A = \varepsilon b c$, $R^2$, unknown solver SVG plot), **Lab Readings actual-yield mass picker**, **D1 Compound Lookup** with offline cache (`stoich_compounds_cache_v1`), **Start $t_{1/2}$ Timer** on Kinetics, and full typed `receiveTransfer()` across all units.
* **Live Note Action Chips (`www/noteActions.js`):** Debounced offline detector right inside **Log → Notes** surfacing one-tap chips to launch PChem calculators, Orgo decks, or Protocol timers.
* **Unified Experiment Runs & Lab Report Dossier (`Log → Runs`):** Backward-compatible `state.experiments` + `activeExperimentId` linking readings, pinned calculations, and tasks under one active run with **Copy Lab Report** (Markdown), **Printable Report** (`.html` print-to-PDF), and **Share `.json`** run bundle exports.
* **Full-App Cloudflare D1 Sync (`backend/` + `www/d1Sync.js`):** Migrated `shell_entries` table on `stoich-db` (`GET /api/shell`, `POST /api/shell/sync`), extended strict Zod schemas for lossless `pchem`, `orgo`, `lab-scan`, and `nutro` round-trips, enforced exact-match CORS origin allowlisting, added `, id ASC` pagination tie-breaking, and surfaced per-module pending counts in Settings.
* **Orgo Cross-Links & Bench Timer Presets:** Added `receiveTransfer({ deckId, reactionId })` and **Add to Protocol** SM-2 due-card button in `modules/orgo/`, plus quick **Bench Timers** (`5m Reflux`, `15m Incubate`, `30m Hold`, `60m Cool`) inside **Protocol → Timers**.
* **Tests:** Expanded Vitest suite to **`29/29` passing** (`15` PChem, `7` Orgo, `7` Lab Scanner).

## [v1.0.0] — 2026-12-26 — Stoich Initial Release (NUTRO LK Bioavailability Workbench)

### Highlights
* **Stoich Offline-First Chemistry Workbench:** Standalone monorepo (`app.stoich.android`) built on Capacitor 6 + GitHub Pages PWA with zero runtime CDN dependencies, bundled local `IBM Plex Sans` / `IBM Plex Mono` WOFF2 typography, calibrated dark graphite surfaces (`#0E0F12` / `#121417` / `#181A1F` + phosphor-emerald `#34C38F`), ColdStart One UI-inspired soft-squircle cards (`22px`), bottom-sheet modals (`24px`), pill controls/nav, Stoich molecular balance app icons + dark splash screens, and 4-tab navigation (**Workbench**, **Log**, **Protocol**, **Solver**) with hold/right-click quick switchers.
* **Interactive Bioavailability Status Strip:** Four live constraint pills (**Fe Synergy**, **Fat-Gated Vit A**, **Dairy Split**, **Retinol**) above the NUTRO LK meal plan that expand inline on tap to show live biochemical formulas and solve metrics.
* **Solver-to-Protocol Adherence Bridge:** Confirmation modal deriving actionable habits (`nutro_rule_tea`, `nutro_rule_lime`, `nutro_rule_soak`, `nutro_rule_dairy_split`, `nutro_rule_b12`, `nutro_rule_greens_raw`) from the current solve and upserting them idempotently into **Protocol → Habits**.
* **Unified Module Island Contract & Schema v2 Sync:** Standardized `window.StoichModules[id]` lazy loader, root SHA-256 Service Worker precache generator (`www/precache-list.js`), isolated Supabase `stoich_sync` table, and automatic migration for imported ColdStarter Schema v2 backups.
* **Consolidated Colombo Retail Price Agent:** Merged twice-weekly Playwright scraper (`agent/`) targeting `modules/nutro/data/prices_latest.json`, chaining GitHub Pages redeploys automatically on price updates with timestamp-keyed IndexedDB cache invalidation (`stoich_nutro_static_v1`).
* **Physical Chemistry Calculators (`modules/pchem/`):** Pure-TS 118-element IUPAC nested/hydrate formula parser, exact rational RREF equation balancer, limiting reagent & yield, solve-for-any-variable dilution/molarity/molality/ppm/Henderson-Hasselbalch buffers, Gibbs/Equilibrium/0th–2nd-order kinetics SVG curves/Arrhenius, synced pinned calculations, and custom reagent quick-picks.
* **Organic Mechanism Trainer (`modules/orgo/`):** 20 canonical declarative mechanisms across 6 decks ($S_N2$, $S_N1$, $E2$, $E1$, Alkene Addition including 1e⁻ radical HBr, EAS) with `360×240` SVG curved-arrow canvas (2e⁻ full-head & 1e⁻ fish-hook arrows, dashed forming-bond guides, ≥40px mobile hit targets), Watch/Practice/Exam modes, build-time valence/charge validator, and SM-2 spaced repetition.
* **On-Device Lab Reading Scanner (`modules/lab-scan/`):** Custom bundled offline ML Kit Android plugin (`LabOcrPlugin.java`) with live ROI camera viewfinder, 7-segment LCD sanitizer, unit-aware instrument parser, Experiment/Session replicate statistics ($n$, mean ± SD, %RSD), one-tap **Send to PChem**, and CSV/Markdown/Lab Note exports.
