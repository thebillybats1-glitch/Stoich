# Stoich — Offline-First Chemistry Workbench

> **Release:** `v1.0.0` (Updated December 26, 2026) · **Android App ID:** `app.stoich.android` · **100% Offline-First PWA + Capacitor 6 APK**

**Stoich** is a 100% offline-first chemistry workbench and biochemical optimization PWA + Capacitor Android app. It runs a single-threaded **HiGHS WebAssembly MILP solver** directly inside the browser and Android WebView—combining **NUTRO LK** (a Sri Lankan bioavailability-aware nutritional optimizer) with modular **Physical Chemistry**, **Organic Mechanism**, **Lab Reading Scanner**, **Protocol**, and **Log** workflows.

* **Live Demo (GitHub Pages):** https://thebillybats1-glitch.github.io/Stoich/
* **Android APK (Signed Release):** https://github.com/thebillybats1-glitch/Stoich/releases/latest
* **Changelog:** [CHANGELOG.md](./CHANGELOG.md)
* **Master Roadmap:** [ROADMAP.md](./ROADMAP.md)

---

## Chemistry Workbench Modules

All four chemistry islands compile to lazy-loaded IIFE bundles under `www/modules/*`, communicate with the vanilla-JS shell via the `window.StoichModules[id]` contract, and run with zero runtime CDN calls.

| Module | Path | Capabilities | Tests |
|---|---|---|---|
| **NUTRO LK** | `modules/nutro/` | Single-threaded HiGHS WASM MILP solver over 83 Sri Lankan foods, interactive 4-pill **Bioavailability Status Strip**, **Solver-to-Protocol** adherence bridge modal, meal plan grid & nutrient guardrails, `stoich_nutro_static_v1` IndexedDB cache | `16/16` Vitest |
| **Physical Chemistry** | `modules/pchem/` | 118-element IUPAC nested/hydrate/coordination formula parser, exact BigInt RREF equation balancer, limiting reagent & yield, solve-for-any-variable dilution/molarity/molality/ppm & Henderson-Hasselbalch buffers, Gibbs/Equilibrium/0th–2nd-order SVG kinetics curves & Arrhenius | `11/11` Vitest |
| **Organic Mechanisms** | `modules/orgo/` | 20 validated mechanisms across 6 decks ($S_N2$, $S_N1$, $E2$, $E1$, Alkene Addition incl. 1e⁻ radical HBr, EAS), `360×240` SVG curved-arrow canvas (2e⁻ full-head & 1e⁻ fish-hook arrows), Watch/Practice/Exam modes, build-time valence/charge validator, SM-2 spaced repetition | `7/7` Vitest |
| **Lab Reading Scanner** | `modules/lab-scan/` + `LabOcrPlugin.java` | Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, 7-segment LCD sanitizer, unit-aware parser, manual web fallback, replicate stats ($n$, mean ± SD, %RSD), one-tap **Send to PChem**, CSV/Markdown/Lab Note exports | `4/4` Vitest |

### Navigation & Offline Design System
* **4-Tab Shell:** **Workbench · Log · Protocol · Solver** with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Score; `Protocol`: Habits / Tasks / Timers).
* **Offline Typography & Theme:** Local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 fonts bundled in `www/fonts/` (`font-src 'self'` CSP), calibrated dark graphite surfaces (`#0E0F12` / `#121417` / `#181A1F` / `#22252B`), phosphor-emerald accent (`#34C38F`), tabular numerals, WCAG AA contrast (`≥ 4.5:1`), and custom molecular balance web/Android icons and dark splash screens.

---

## Biochemical Constraint Modeling (NUTRO LK Solver)

Rather than optimizing raw label nutrients, **NUTRO LK** models absorption biochemistry, cooking retention, and meal-level antagonism directly inside a client-side **Mixed-Integer Linear Program (HiGHS WASM)** over an 83-food Sri Lankan dataset calibrated to the **SL Ministry of Health / South Asian BMI 21.0 standard**:

| Biochemical Mechanism | Mathematical / Algorithmic Formulation |
|---|---|
| **Linearized Vitamin C – Non-Heme Iron Synergy** | Continuous auxiliary variable `iron_vitc_bonus ≥ 0` bounded linearly by `≤ 0.80 × Σ(base_non_heme_Fe)` and `≤ 0.016 × Σ(enhancer_VitC_mg)`, eliminating bilinear `x_iron × x_lime` terms while capping enhancement at `1.8×`. |
| **Tea / Coffee Tannin Inhibition & Phytate Soaking** | Separates heme iron (`25%` fixed absorption) from non-heme iron (`iron_base_absorption × soak_mult × 0.55_if_tea`). Overnight soaking unlocks per-food phytase multipliers for iron and zinc. |
| **12:1 β-Carotene Fat-Gating** | Separates preformed `retinol_mcg` from `beta_carotene_mcg` (`RAE = retinol + β-carotene / 12`), enforces `splittable_fat ≥ 15 g/day`, and ensures every carotenoid-rich meal slot receives `≥ 5 g` lipid (*pol*, *pol kiri*, oil) for micelle formation. |
| **Dairy Calcium 4th-Slot Separation** | Isolates `dairy_calcium` foods into the **Snack / Tea-Time** slot away from the primary iron Lunch/Dinner plate, plus a post-split display audit if cross-food main-meal calcium exceeds `300 mg` (`0.75×` competition check). |
| **Preformed Retinol Toxicity Ceiling** | Hard upper limit `Σ retinol_mcg ≤ 3,000 µg/day` plus `chicken_liver ≤ 25 g/day` while excluding non-toxic plant β-carotene. |
| **Discrete MILP Rounding & Goal-Programming Resilience** | Integer step variables prevent fractional whole eggs (`50 g`), half-limes (`17.5 g`), or B12 tablets (`1 tab`). Soft slack penalties (`50,000 LKR/unit`) guarantee the solver never crashes on strict edge-case toggles. |
| **Solver-to-Protocol Adherence Bridge** | Derives deterministic habit rules (`nutro_rule_tea`, `nutro_rule_lime`, `nutro_rule_soak`, `nutro_rule_dairy_split`, `nutro_rule_b12`, `nutro_rule_greens_raw`) from the active solve and upserts them idempotently into **Protocol → Habits**. |

---

## Local-First Architecture

```mermaid
flowchart LR
  subgraph Shell["Stoich Shell (www/) — Vanilla JS · Hash Router · Strict CSP"]
    NAV["4 Tabs: Workbench · Log · Protocol · Solver"]
    SW["Service Worker (sw.js + precache-list.js)"]
    SYNC["Schema v2 Deterministic Merge (mergeStates)"]
  end

  subgraph Islands["Lazy-Loaded Chemistry Islands (www/modules/*)"]
    NUTRO["modules/nutro<br/>React 19 + TS + HiGHS WASM"]
    PCHEM["modules/pchem<br/>Pure TS Calculators"]
    ORGO["modules/orgo<br/>SVG + JSON Mechanisms"]
    LAB["modules/lab-scan<br/>Bundled ML Kit OCR"]
  end

  subgraph Storage["Storage & Delivery"]
    IDB["IndexedDB (stoich_nutro_static_v1)<br/>83 LK Foods + Retail Prices"]
    SUPA["Supabase (stoich_sync)<br/>Compact User State Only"]
    AGENT["GitHub Actions Price Agent<br/>Colombo Retail Cron (Mon/Thu)"]
    TARGETS["GitHub Pages PWA + Capacitor 6 Android APK"]
  end

  NAV --> Islands
  NUTRO --> IDB
  Shell --> SYNC --> SUPA
  AGENT --> NUTRO
  Shell --> SW --> TARGETS
```

### Engineering Guardrails
1. **100% Offline-First:** Zero runtime CDN calls (no remote fonts, no remote WASM, no analytics). All `14` offline assets (local IBM Plex WOFF2 fonts + all built `www/modules/**` bundles and `highs.wasm`) are precached via SHA-256 `www/precache-list.js`.
2. **Relative Paths Only:** All assets resolve via `./` and Vite `base: './'`, running identically on `github.io/Stoich/`, custom domains, and Capacitor's `https://localhost`.
3. **Single-Threaded WASM:** Zero `SharedArrayBuffer` or COOP/COEP header requirements.
4. **Deterministic Schema v2 Sync:** Static datasets stay in local IndexedDB (`stoich_nutro_static_v1`, auto-invalidated on `prices_latest.generated_at`); only compact user-mutable state under `state.modules.{nutro,pchem,orgo,lab}` syncs to Supabase (`stoich_sync`) with LWW timestamps and soft-delete tombstones.

---

## Development & Build

### Prerequisites
* Node.js 20+ (22 recommended)
* Python 3.12+ (for the Colombo retail price agent)
* Java 17 (Temurin) + Android SDK (for local APK builds; CI builds automatically via GitHub Actions)

### Commands
```bash
# Install root Capacitor + all 4 chemistry module dependencies
npm ci
npm --prefix modules/nutro ci
npm --prefix modules/pchem ci
npm --prefix modules/orgo ci
npm --prefix modules/lab-scan ci

# Run all unit tests across all 4 modules (38/38 Vitest)
npm test

# Build all chemistry modules into www/modules/* and regenerate www/precache-list.js
npm run build

# Sync built web bundle into Capacitor Android project
npx cap sync android

# Run Colombo retail price normalizer & WAF-fallback unit tests (6/6 unittest)
python -m unittest agent/test_normalizer.py
```

---

## Automated CI/CD Workflows

| Workflow | Trigger | Output |
|---|---|---|
| `.github/workflows/deploy-pages.yml` | Push to `main`, manual dispatch, `workflow_call` | Tests & builds all modules, regenerates SW manifest, deploys `www/` to GitHub Pages |
| `.github/workflows/android-build.yml` | Push to `main`, manual dispatch | Tests & builds all modules, syncs Capacitor Android, uploads `stoich-android-debug-apk` artifact |
| `.github/workflows/release.yml` | Git tag `v*`, manual dispatch | Builds & signs `Stoich.apk` using repository secrets, publishes GitHub Release with notes from `CHANGELOG.md` |
| `.github/workflows/update_prices.yml` | Mon & Thu `02:00 UTC` (`07:30 Asia/Colombo`), manual dispatch | Runs Playwright Colombo retail scraper (`agent/`), updates `modules/nutro/data/prices_latest.json`, triggers Pages redeploy on diff |

---

## Supabase Cloud Sync Setup (`stoich_sync`)

Run once in your Supabase SQL editor to provision the isolated Stoich sync table with Row-Level Security:

```sql
create table if not exists public.stoich_sync (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.stoich_sync enable row level security;

create policy "Users manage own stoich_sync" on public.stoich_sync
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### Migrating from Legacy ColdStarter
This repository replaces the earlier ColdStarter project files and releases (`v1.3.0`–`v1.5.0`). Existing **ColdStarter Schema v2 JSON backups** can still be imported directly from **Settings → Local JSON backup**, automatically migrating `state.nutro` → `state.modules.nutro`.

---

## Android Release Signing Secrets

To publish signed `Stoich.apk` artifacts via `.github/workflows/release.yml` when pushing a `v*` tag, configure these GitHub repository secrets from a release keystore:
* `ANDROID_KEYSTORE_BASE64`
* `ANDROID_KEYSTORE_PASSWORD`
* `ANDROID_KEY_ALIAS`
* `ANDROID_KEY_PASSWORD`

---

## Roadmap Progress

| Phase | Scope | Status |
|---|---|---|
| **Phase 0** | Standalone `stoich` monorepo, Capacitor 6 Android rebrand, unified `window.StoichModules` contract, 4-tab shell (`Workbench`, `Log`, `Protocol`, `Solver`), `stoich_sync`, `agent/` consolidation | Complete |
| **Phase 1** | **NUTRO LK v1.0**: Interactive 4-pill Bioavailability Status Strip, Solver-to-Protocol adherence modal, chemistry-first README & `v1.0.0` release | Complete |
| **Phase 2** | **Physical Chemistry (`modules/pchem/`)**: Nested/hydrate formula parser, rational equation balancer, buffers, Gibbs ΔG, rate laws SVG curves | Complete |
| **Phase 3** | **Organic Mechanisms (`modules/orgo/`)**: 360×240 declarative JSON graphs, 2e⁻ & 1e⁻ curved-arrow SVG canvas, 20 decks + SM-2 | Complete |
| **Phase 4** | **Lab Reading Scanner (`modules/lab-scan/`)**: Bundled offline ML Kit Android plugin, 7-segment LCD parser, replicate stats, PChem handoff & CSV/MD export | Complete |
