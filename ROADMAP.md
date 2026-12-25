# Stoich — Offline-First Chemistry Workbench Roadmap

> **Status:** All Phases (0–4) Complete · Ready for v1.0.0 Release
> **Vision:** Evolve ColdStarter's offline-first PWA, Capacitor Android wrapper, and Schema v2 sync engine into **Stoich**—a modular, local-first chemistry workbench anchored by **NUTRO LK** (bioavailability-aware nutritional MILP solver) and expanding into Physical Chemistry calculators, Organic Mechanism drills, and an on-device Lab Reading Scanner.

---

## 1. Strategic Positioning & Platform Targets

* **Core Differentiator:** Lead with **biochemical modeling and local-first systems engineering** (in-browser single-threaded HiGHS WebAssembly MILP solver, offline IndexedDB static datasets, deterministic Schema v2 state sync). Keep ColdStarter's full productivity suite (Habits, Tasks/To-Dos, Routines/Pomodoro, Journal, Score/Momentum) reframed into **Protocol** and **Log** workflows alongside lab tools.
* **Repository & Compatibility:** Fresh standalone **`stoich`** repository forked from ColdStarter v1.5.0, keeping ColdStarter untouched for existing installs. Consolidates the decoupled Sri Lankan retail price-scraping agent (`agent/`) from `NUTRO` as the single source of truth.
* **Web Hosting & Landing Page:** Automated GitHub Pages deployment (`.github/workflows/deploy-pages.yml`, also callable via `workflow_call` from `update_prices.yml`). Retains a smart-gated **Stoich Web Landing Page** (Live Solver CTA + signed APK download for new web visitors; direct boot into **Solver** on Capacitor APK, installed PWAs, and signed-in sessions). Ko-fi links removed for clean portfolio presentation.
* **Mobile Packaging:** **Android + Web PWA only** (`ios/` and `ios-build.yml` dropped). Capacitor 6 + Java 17 (`appId: "app.stoich.android"`, `appName: "Stoich"`, `androidScheme: "https"`), signed with a dedicated `stoich-release.jks` keystore on GitHub Releases.
* **Unified Visual Theme:** Cohesive dark slate palette across the shell and all 4 modules (`#0B0D10` canvas, `#14171C` elevated cards, `#232832` hairline borders, emerald/amber/rose scientific semantics, tabular monospace numbers).

---

## 2. Target Monorepo & Architecture

### Directory Structure
```text
stoich/
├── www/                             # Built static output (consumed by GitHub Pages & Capacitor)
│   ├── index.html                   # Shell, strict CSP, Stoich landing view, 4-tab mobile nav
│   ├── styles.css                   # Unified dark slate theme (#0B0D10 / #14171C / #232832)
│   ├── app.js                       # Hash router, Schema v2 mergeStates, Workbench Hub, module loader
│   ├── sync.js                      # Supabase deterministic sync (table: stoich_sync)
│   ├── sw.js                        # Offline Service Worker (Cache-First for .wasm & hashed chunks)
│   ├── precache-list.js             # Auto-generated unified manifest across all www/modules/**
│   └── modules/                     # Built lazy-loaded IIFE module bundles
│       ├── nutro/                   # nutro-island.js, nutro-island.css, highs/highs.wasm
│       ├── pchem/                   # pchem-island.js, pchem-island.css
│       ├── orgo/                    # orgo-island.js, orgo-island.css
│       └── lab-scan/                # lab-scan-island.js, lab-scan-island.css
├── modules/                         # Source code for lazy-loaded chemistry islands
│   ├── nutro/                       # Phase 1: React 19 + TS + scoped Tailwind v4 + HiGHS WASM
│   ├── pchem/                       # Phase 2: Pure TypeScript + shared shell CSS variables
│   ├── orgo/                        # Phase 3: Pure TypeScript + SVG + declarative JSON decks
│   └── lab-scan/                    # Phase 4: Pure TypeScript + custom bundled ML Kit Android plugin
├── agent/                           # Decoupled Colombo Playwright retail price scraper (Mon/Thu)
├── scripts/
│   └── generate-sw-manifest.mjs     # Unified SHA-256 SW precache manifest generator for www/modules/**
├── android/                         # Capacitor 6 Android project (app.stoich.android)
├── capacitor.config.json            # webDir: "www", server.androidScheme: "https"
└── .github/workflows/
    ├── deploy-pages.yml             # Push / dispatch / workflow_call -> build all modules -> Pages
    ├── android-build.yml            # Build modules -> npx cap sync android -> Debug APK artifact
    ├── release.yml                  # Tag v* -> build -> signed Stoich.apk -> GitHub Release
    └── update_prices.yml            # Twice-weekly Colombo price scrape -> calls deploy-pages.yml
```

### Standardized Module Island Contract (`window.StoichModules[id]`)
Every module in `modules/*` compiles to an IIFE bundle exposing:
```ts
interface StoichModuleIsland {
  mount(container: HTMLElement, bridge: StoichHostBridge): void;
  unmount(): void;
  setSubRoute?(subRoute: string): void;
  receiveTransfer?(payload: unknown): void;
}
```
The shell provides `StoichHostBridge`:
* `getModuleState(moduleId)` / `saveModuleState(moduleId, next)` / `subscribe(listener)`
* `showToast(message)` / `onSubRouteChange(subRoute)`
* Cross-module actions:
  * `upsertProtocolHabits(rules[])` — Solver → Protocol deterministic rule upsert
  * `appendToTodayLabNote(markdown)` — PChem & Lab Scan → Log Notes append
  * `openModuleWithPayload(moduleId, subRoute, payload)` — Lab Scan → PChem handoff

### Schema v2 Sync & Storage Architecture
* **Supabase Isolation:** Reuses the existing Supabase project with a dedicated **`stoich_sync`** table (`user_id`, `state`, `updated_at`, RLS scoped to `auth.uid()`) and `stoich_v1` / `stoich_auth` / `stoich_sync_meta` localStorage keys.
* **ColdStarter Backup Import:** JSON backup import accepts both Stoich Schema v2 and legacy ColdStarter Schema v2 exports (automatically migrating `state.nutro` → `state.modules.nutro`).
* **Local-Only Heavy Data:** The 83-food Sri Lankan bioavailability dataset + prices live strictly in IndexedDB (`stoich_nutro_static_v1`, invalidated off `prices_latest.updated_at`), bundled IUPAC/pKa tables and Orgo decks compile into module chunks, and Lab Scanner photos are never persisted or synced.
* **Synced User State (`state.modules`):**
```json
{
  "version": 2,
  "settings": {},
  "habits": [],
  "todos": [],
  "routines": [],
  "reminders": [],
  "journal": {},
  "modules": {
    "nutro": {
      "settings": {},
      "customTargets": {},
      "customConstraints": {},
      "priceOverrides": {},
      "savedPlans": []
    },
    "pchem": {
      "pinnedCalcs": [],
      "customConstants": {}
    },
    "orgo": {
      "deckProgress": {},
      "sm2Schedule": {}
    },
    "lab": {
      "readings": []
    }
  }
}
```

### 4-Tab Mobile Navigation (360px Viewport)
1. **Solver** *(Default)* (`#solver`, `#solver/meals|ledger|saved|pola`) — NUTRO LK Bioavailability Optimizer.
2. **Workbench** (`#workbench`, `#workbench/pchem|orgo|lab-scan`) — 3-card Hub with live status badges (pinned calcs count, Orgo SM-2 cards due today, today's lab readings) and a compact `← Workbench` header bar inside active tools.
3. **Protocol** (`#protocol`) — Segmented sub-tabs **`[Habits | Tasks | Timers]`** preserving ColdStarter Habits, To-Dos (SmartTaskParser + Local Notifications), and Routines/Pomodoro timers.
4. **Log** (`#log`) — Segmented sub-tabs **`[Notes | Readings | Score]`** combining Journal/Lab Notes, Lab Scanner Readings (with replicate stats & export), and Score/Momentum analytics. Sync status pill and Settings gear stay in the topbar.

---

## 3. Phased Implementation Plan

### Phase 0: Foundation, Repo Scaffold, Rebrand & Unified Shell
**Goal:** Establish the standalone `stoich` monorepo, consolidate `agent/`, lock in the `window.StoichModules` contract and unified build/SW pipeline, and flip the UI hierarchy so chemistry leads.

- [x] **Scaffold `stoich` & Drop Legacy iOS:** Fork clean working tree from ColdStarter v1.5.0, remove `ios/` and `ios-build.yml`, merge `Project_NUTRO/agent/` and `update_prices.yml` targeting `modules/nutro/data/prices_latest.json`.
- [x] **Modularize Folders & Unified Build:** Move `nutro-module/` → `modules/nutro/` outputting to `www/modules/nutro/`, add root `npm run build` / `npm test` orchestration, and add root `scripts/generate-sw-manifest.mjs` generating `www/precache-list.js`.
- [x] **Capacitor Android Rebrand:** Update `capacitor.config.json`, `android/app/build.gradle`, `strings.xml`, and `MainActivity.java` to `app.stoich.android` / `Stoich` (`versionCode 100`, `versionName "1.0.0"`), staying on Capacitor 6 + Java 17.
- [x] **CI/CD Workflows:** Update `deploy-pages.yml` (add `workflow_call`), `android-build.yml`, `release.yml` (`Stoich.apk`), and `update_prices.yml` (chaining `deploy-pages.yml` on price diff).
- [x] **Shell, Sync, SW & 4-Tab Nav:**
  * Update `www/sync.js` (`stoich_sync`, `stoich_auth`, `stoich_sync_meta`) and `www/sw.js` (`stoich-v1-${BUILD_REV}`).
  * Rebrand `www/index.html`, `www/manifest.json`, and Landing Page for **Stoich** (remove Ko-fi links, preserve smart gate).
  * Unify `www/styles.css` and `modules/nutro/src/index.css` onto `#0B0D10` / `#14171C` / `#232832`.
  * Refactor `www/app.js` for 4 tabs (`Solver`, `Workbench`, `Protocol [Habits|Tasks|Timers]`, `Log [Notes|Readings|Score]`), Schema v2 `state.modules.*` + `mergeStates`, ColdStarter JSON import migration, `window.StoichModules` loader, and `StoichHostBridge`.
- [x] **NUTRO Module Contract Alignment:** Mount via `window.StoichModules.nutro`, resolve `./modules/nutro/highs/highs.wasm`, and invalidate `stoich_nutro_static_v1` IndexedDB off `prices_latest.updated_at`.

**Exit Criteria:** Clean `main` branch in `stoich`; passing Vitest + Python normalizer unit tests; green `npm run build` and `npx cap sync android`; `highs.wasm` solves offline on both GitHub Pages and Capacitor APK; `deploy-pages.yml` and `android-build.yml` green.

---

### Phase 1: NUTRO LK v1.0 (Portfolio Launch)
**Goal:** Ship a polished, chemistry-first `v1.0.0` release communicating biochemical modeling and local-first systems engineering to technical reviewers.

- [x] **Interactive Bioavailability Status Strip:** Add 4 compact live pills above the generated meal plan (`Fe Synergy`, `Fat-Gated Vit A`, `Dairy Split`, `Retinol Safety`) with green/amber/muted states. Tapping any pill expands an inline biochemical breakdown card displaying exact live solve numbers (e.g., `+mg` bonus absorbed iron from raw *dehi*, fat grams per carotenoid meal, dairy slot placement, retinol µg vs `3,000 µg` cap).
- [x] **Solver-to-Protocol Bridge (`Save to Protocol`):** Add a quick confirmation modal pre-checking applicable rules derived from the current solve (`nutro_rule_tea`, `nutro_rule_soak`, `nutro_rule_dairy_split`, `nutro_rule_b12`, `nutro_rule_lime`) and upserting them into **Protocol → Habits** by deterministic IDs so re-saving updates rather than duplicates.
- [x] **Chemistry-First README & Signed `v1.0.0` Release Prep:** Author `README.md` with biochemical constraint math, local-first architecture diagram, live GitHub Pages link, Supabase `stoich_sync` SQL setup, and `CHANGELOG.md` `v1.0.0` release notes (ready for signed `v1.0.0` tag publish).

**Exit Criteria:** Live GitHub Pages demo and signed `v1.0.0` GitHub Release linked on portfolio; all Vitest engine and bridge tests passing.

---

### Phase 2: Physical Chemistry Calculators (`modules/pchem/`)
**Goal:** Deliver a fast, zero-bloat pure TypeScript utility suite for lab prep and coursework.

- [x] **Formula Parser & Stoichiometry Engine:**
  * Bundle 118-element IUPAC standard atomic weights JSON (~4 KB).
  * Parse nested parentheses, hydrates (`CuSO4·5H2O`), and coordination brackets (`[Co(NH3)6]Cl3`).
  * Auto-balance chemical equations via exact rational Gaussian elimination, feeding directly into limiting reagent, theoretical yield, and percent yield calculations.
- [x] **Solutions & Acid-Base Suite:**
  * Solve-for-any-missing-variable inputs with inline unit selectors (`mL`/`L`, `mg`/`g`, `mM`/`M`, `°C`/`K`, `J`/`kJ`) for dilution ($C_1V_1 = C_2V_2$), molarity, molality, and ppm/ppb.
  * Buffer pH via Henderson-Hasselbalch with a bundled offline pKa table (Acetate, Phosphate pKa1/2/3, Tris, Citrate, HEPES, NH₄⁺) and a live validity warning when $[\text{A}^-]/[\text{HA}]$ falls outside `0.1–10`.
- [x] **Thermodynamics & Kinetics Suite:**
  * Solve-for-any-variable Gibbs free energy ($\Delta G = \Delta H - T\Delta S$, auto-normalizing `kJ/mol` vs `J/(mol·K)`, computing crossover temperature $T_{\text{eq}}$ and spontaneity quadrant) and equilibrium constant ($\Delta G^\circ = -RT\ln K$).
  * Solve-for-any-variable 0th, 1st, and 2nd-order integrated rate laws + half-life ($t_{1/2}$) with a lightweight inline SVG decay curve + two-point Arrhenius activation energy ($E_a$).
- [x] **Sync & Cross-Module Integration (`state.modules.pchem`):**
  * `pinnedCalcs[]`: Replayable named snapshots (with `updatedAt` / `deletedAt` tombstones) that reopen live into the calculator on tap, plus one-tap **Log to Notes**.
  * `customConstants{}`: User reagent presets (formula/MW, stock M, custom pKa) surfaced in calculator quick-picks.
  * Implement `receiveTransfer(payload)` so Phase 4's **Send to PChem** pre-fills mass/pH/concentration inputs directly.

**Exit Criteria:** 100% offline pure-TS module (`www/modules/pchem/`) with comprehensive Vitest suite covering nested/hydrate parsing, rational equation balancing, unit conversions, edge cases, and Schema v2 merge behavior.

---

### Phase 3: Organic Mechanism Trainer (`modules/orgo/`)
**Goal:** Build an interactive, 60 fps mobile-friendly curved-arrow reaction trainer backed by declarative JSON decks.

- [x] **Declarative JSON Graph Schema & Build Validator:**
  * Pre-authored normalized `360×240` SVG coordinates per reaction step with explicit addressable IDs for **atoms**, **bonds** (including `wedge`/`dash` stereochemistry), **lone pairs**, and **dashed forming-bond guides** (`order: 0, dashed: true`).
  * Per-step pedagogy metadata: short step prompt, progressive `hints[]` (e.g., Hint 1/3), curated `commonMistakes[]` feedback rules, post-check mechanistic explanation, and optional final stereochemistry/regiochemistry outcome prompt.
  * Build-time Vitest validator verifying electron conservation, formal charges, valence limits, coordinate bounds, and arrow endpoint IDs across every deck.
- [x] **Touch-Friendly SVG Curved-Arrow Canvas:**
  * Tap-source → tap-target with ≥40px invisible hit targets on atoms/lone-pairs, bond midpoints, and dashed forming-bond guides.
  * Support both **2e⁻ full-head (`→`)** and **1e⁻ fish-hook (`⇀`)** arrows with live Bézier preview, human-readable drawn-arrows list (e.g., *"lone pair on N5 → new bond C2–N5"*), Undo/Clear controls, and an explicit **Check Step** button.
- [x] **3 Study Modes & Starter Decks (~20 Reactions):**
  * **Watch:** Animated step-by-step playback (never alters SM-2).
  * **Practice:** Interactive arrow drawing showing expected arrow count, progressive hints, and tailored `commonMistakes[]` feedback.
  * **Exam:** Timed recall with arrow count and hints hidden.
  * Ship 3–4 canonical reactions per deck across $S_N1$, $S_N2$, $E1$, $E2$, Electrophilic Addition, and Electrophilic Aromatic Substitution (EAS).
- [x] **SM-2 Spaced Repetition & Sync (`state.modules.orgo`):**
  * Auto-grade SM-2 quality (`0–5`) from mistake count, hint usage, first-try mastery, and Exam timer (with optional manual Again/Hard/Good/Easy override).
  * Sync `sm2Schedule` via per-card LWW (`updatedAt`) and `deckProgress` mastery counters via monotonic `Math.max` merge.

**Exit Criteria:** Smooth 60 fps SVG interaction on 360px mobile; all ~20 JSON decks pass build-time chemistry validation; SM-2 schedules persist offline and merge deterministically across devices.

---

### Phase 4: On-Device Lab Reading Scanner (`modules/lab-scan/`)
**Goal:** Capture digital lab instrument displays 100% offline on Android and feed clean numerical readings directly into Log and PChem.

- [x] **Bundled Offline Android OCR Plugin:**
  * Author a lean custom Capacitor 6 Android plugin (`LabOcrPlugin.java`) wrapping **bundled** `com.google.mlkit:text-recognition` (zero Play Services model download, ~5 MB APK delta).
  * Live camera viewfinder with centered ROI crop box + 7-segment LCD sanitizer (`O→0`, `l/I→1`, `S→5`, `B→8`) + unit-aware regex parser (`g`, `mg`, `pH`, `mV`, `Abs`, `nm`, `°C`).
  * Clean manual-entry fallback on Web PWA.
- [x] **Reading Confirmation, Sessions & Replicate Stats (`state.modules.lab`):**
  * Tap-to-confirm overlay tagging optional Experiment/Session label, `sampleLabel`, `instrumentType`, `value`, `unit`, optional `wavelengthNm`/`tempC`, `source: "ocr" | "manual"`, `timestamp`, `updatedAt`, and `deletedAt` tombstones (never syncing raw photos).
  * Display in **Log → Readings** grouped by Experiment/Session with inline replicate statistics ($n$, mean ± SD, %RSD) per group/unit.
- [x] **Cross-Module Bridge & Exports:**
  * One-tap **Send to PChem** pre-filling a balance mass or pH reading into `modules/pchem/`.
  * Scoped exports (by Experiment/Session or Date Range): **Copy-to-Clipboard**, **File Export** (`.csv` and `.md` via Web Blob download / Android Capacitor FileProvider Share), and one-tap **Insert Table into Today's Lab Note** appending Markdown directly into **Log → Notes**.

**Exit Criteria:** Reliable offline capture of analytical balance/pH meter/spectrophotometer displays on Android; instant CSV/Markdown/Lab Note export and PChem handoff; passing unit tests for 7-segment sanitization, regex parsing, and replicate statistics.

---

## 4. Engineering Guardrails (Non-Negotiable)

1. **100% Offline-First:** Zero runtime CDN dependencies (no remote fonts, no remote WASM, no analytics scripts, no online ML Kit downloads). Every asset must be precached by `sw.js` or bundled inside `www/` / APK.
2. **Relative Paths Only:** Always use `./` paths and Vite `base: './'` so the identical build runs on `github.io/<repo>/`, custom domains, and Capacitor's `https://localhost`.
3. **Single-Threaded WASM:** Never introduce `SharedArrayBuffer` or COOP/COEP header requirements (GitHub Pages does not support custom HTTP response headers).
4. **Hash Routing Only:** Never use `history.pushState` root-path routing; always ignore Supabase auth callback hashes (`access_token=`, `error=`).
5. **Strict CSP Hygiene:** Maintain strict `index.html` CSP (`default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://*.supabase.co; worker-src 'self' blob:`).
