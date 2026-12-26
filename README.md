<div align="center">

# Stoich

**100% Offline-First Chemistry Workbench PWA & Android App**

[![Release](https://img.shields.io/badge/release-v1.1.0-34C38F?style=flat-square)](https://github.com/thebillybats1-glitch/Stoich/releases/latest)
[![Platform](https://img.shields.io/badge/platform-PWA%20%7C%20Android%20(Capacitor%206)-181A1F?style=flat-square)](https://thebillybats1-glitch.github.io/Stoich/)
[![Offline](https://img.shields.io/badge/offline--first-100%25%20local-34C38F?style=flat-square)](#architecture)
[![Tests](https://img.shields.io/badge/vitest-29%2F29%20passing-34C38F?style=flat-square)](#development--build)

[Live Demo](https://thebillybats1-glitch.github.io/Stoich/) · [Download APK](https://github.com/thebillybats1-glitch/Stoich/releases/latest) · [Changelog](./CHANGELOG.md) · [Roadmap](./ROADMAP.md)

</div>

---

## Overview

**Stoich** is a modular, local-first chemistry workbench built as a Progressive Web App and Capacitor 6 Android application (`app.stoich.android`). It unites **Physical Chemistry** calculators, interactive **Organic Mechanisms**, and an on-device **Lab Reading & Note Scanner** alongside **Experiment Runs / Lab Dossier**, **Log** notes, and **Protocol** workflows—running offline in the browser and Android WebView with zero runtime CDN calls, plus optional **Full-App Cloudflare D1** (and Supabase) delta sync.

### Key Highlights
* **Connected Lab Workbench:** Scan or paste a multi-line lab note in `lab-scan` (or type in **Log → Notes**) to jump directly into **PChem** buffer/pH, titration equivalence curves, Beer-Lambert calibration, molarity, dilution, equation balancing, **Orgo** mechanism decks, **Protocol** tasks, or quick bench timers (`5m`–`60m` & kinetics $t_{1/2}$).
* **Unified Experiment Runs (`Log → Runs`):** Group scanned readings, pinned PChem calculations, notes, and tasks under an active experiment run with one-tap **Copy Lab Report** (Markdown), **Printable Report** (`.html` print-to-PDF), and **Share `.json`** bundle exports.
* **3-Tab Shell (`Workbench` · `Log` · `Protocol`):** Fast navigation with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Runs / Score; `Protocol`: Habits / Tasks / Timers).
* **Offline Design System:** Bundled local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 fonts (`font-src 'self'` CSP), calibrated dark graphite surfaces (`#0E0F12` / `#121417` / `#181A1F` / `#22252B`), phosphor-emerald accent (`#34C38F`), tabular numerals, and WCAG AA contrast ($\ge 4.5:1$).
* **Full-App Delta Sync (`Cloudflare D1` + `Supabase`):** Syncs `pchem`, `orgo`, `lab-scan`, `nutro` (`module_entries`) **and** shell data (`habits`, `todos`, `routines`, `reminders`, `journal`, `experiments`, `settings` via `shell_entries`) with LWW timestamps, tombstones, exact-match CORS allowlisting, and offline-cached `/api/compounds` lookups.

---

## Chemistry Workbench Modules

All three chemistry islands compile to lazy-loaded IIFE bundles under `www/modules/*`, communicate with the vanilla-JS shell via the `window.StoichModules[id]` contract, and operate completely offline.

| Module | Path | Capabilities | Test Suite |
| :--- | :--- | :--- | :---: |
| **Physical Chemistry** | `modules/pchem/` | 118-element IUPAC nested/hydrate/coordination formula parser, exact `BigInt` RREF equation balancer, limiting reagent & yield (with **Lab Readings mass picker**), dilution/molarity/molality/ppm & Henderson-Hasselbalch buffers, **exact quadratic acid-base pH ($pK_w(T)$)**, **Titration Curve Analyzer ($\Delta\text{pH}/\Delta V$, $V_{eq}$, $pK_a$)**, **Beer-Lambert OLS calibration ($R^2$)**, Gibbs ($\Delta G$), equilibrium, 0th–2nd-order SVG kinetics curves & Arrhenius, plus **D1 Compound Lookup** with offline cache | `15/15` Vitest |
| **Organic Mechanisms** | `modules/orgo/` | 20 validated mechanisms across 6 decks ($S_N2$, $S_N1$, $E2$, $E1$, Alkene Addition incl. $1e^-$ radical HBr, EAS), $360 \times 240$ SVG curved-arrow canvas ($2e^-$ full-head & $1e^-$ fish-hook arrows), Watch/Practice/Exam modes, build-time valence/charge validator, SM-2 spaced repetition, **Add due to Protocol** bridge, and deep-link transfers from Lab Notes | `7/7` Vitest |
| **Lab Reading Scanner** | `modules/lab-scan/`<br>`LabOcrPlugin.java` | Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, **`Meter / Display`** 7-segment LCD sanitizer + **`Lab Note → Actions`** structured multi-line parser, replicate stats ($n$, $\text{mean} \pm \text{SD}$, `%RSD`), unit-aware **Send to PChem** & session batch titration/Beer-Lambert handoffs, CSV/Markdown/Lab Note exports | `7/7` Vitest |

---

## Architecture

```mermaid
flowchart LR
  subgraph Shell["Stoich Shell (www/) — Vanilla JS · Hash Router · Strict CSP"]
    NAV["3 Tabs: Workbench · Log · Protocol"]
    NOTES["Live Note Action Chips (noteActions.js)"]
    RUNS["Active Run & Lab Report Dossier"]
    SW["Service Worker (sw.js + precache-list.js)"]
  end

  subgraph Islands["Lazy-Loaded Chemistry Islands (www/modules/*)"]
    PCHEM["modules/pchem<br/>Pure TS Calculators + SVG Plots"]
    ORGO["modules/orgo<br/>SVG + JSON Mechanisms"]
    LAB["modules/lab-scan<br/>Meter + Lab Note ML Kit OCR"]
  end

  subgraph Backend["Cloudflare Workers + D1 ($0 Tier) / Optional Supabase"]
    D1["D1: module_entries + shell_entries<br/>(Delta Sync · Exact-Match CORS)"]
    CMP["D1: compounds (Offline Cached)"]
    SUPA["Optional Supabase (stoich_sync)"]
  end

  LAB -- "typed LabTransferPayload" --> PCHEM
  LAB -- "Markdown" --> NOTES
  NOTES -- "action chips" --> PCHEM & ORGO & NAV
  PCHEM & LAB & NOTES <--> RUNS
  Shell & Islands <--> D1
  PCHEM <--> CMP
  Shell -. "optional" .-> SUPA
  Shell --> SW
```

### Engineering Guardrails
1. **Zero Runtime CDN Calls:** No remote fonts or analytics. Local IBM Plex WOFF2 fonts + built `www/modules/{pchem,orgo,lab-scan}/*` bundles (`11` precached assets via SHA-256 `www/precache-list.js`) plus `d1Sync.js` and `noteActions.js` run offline-first.
2. **Relative Paths Only:** Assets resolve strictly via `./` and Vite `base: './'`, ensuring identical behavior on `github.io/Stoich/`, custom domains, and Capacitor's `https://localhost`.
3. **Backward-Compatible Sync:** User state syncs deterministically with LWW timestamps and soft-delete tombstones across both `module_entries` (`pchem`, `orgo`, `lab-scan`, `nutro`) and `shell_entries` (`setting`, `habit`, `todo`, `routine`, `reminder`, `journal`, `experiment`). Legacy `state.modules.nutro` data in backups/cloud rows is preserved cleanly.

---

## Development & Build

### Prerequisites
* **Node.js** 20+ (22 recommended)
* **Java 17 (Temurin)** + **Android SDK** *(required only for local APK builds; CI handles automated builds)*

### Quick Start

```bash
# 1. Install root Capacitor & chemistry module dependencies
npm ci
npm --prefix modules/pchem ci
npm --prefix modules/orgo ci
npm --prefix modules/lab-scan ci

# 2. Run all unit tests across all 3 modules (29/29 Vitest)
npm test

# 3. Build all chemistry modules into www/modules/* and regenerate precache-list.js
npm run build

# 4. Sync built web bundle into the Capacitor Android project
npx cap sync android
```

---

## CI/CD Workflows

| Workflow | Trigger | Action |
| :--- | :--- | :--- |
| [`deploy-pages.yml`](./.github/workflows/deploy-pages.yml) | Push to `main`, manual, `workflow_call` | Tests & builds all modules, regenerates SW manifest, deploys `www/` to GitHub Pages |
| [`android-build.yml`](./.github/workflows/android-build.yml) | Push to `main`, manual | Tests & builds all modules, syncs Capacitor Android, uploads `stoich-android-debug-apk` |
| [`release.yml`](./.github/workflows/release.yml) | Tag `v*`, manual | Builds & signs `Stoich.apk` using repo secrets, publishes GitHub Release with `CHANGELOG.md` notes |

---

## Configuration & Deployment

<details>
<summary><strong>Cloudflare Workers + D1 Full-App Sync (<code>backend/</code>)</strong></summary>

Stoich includes a `$0`-tier **Cloudflare Workers + Hono + D1 (SQLite)** backend in [`backend/`](./backend/README.md) with:
* `module_entries` delta sync (`GET /api/entries`, `POST /api/entries/sync`)
* `shell_entries` full-app delta sync (`GET /api/shell`, `POST /api/shell/sync`)
* Indexed `compounds` & `food_items` lookups (`GET /api/compounds`, `GET /api/foods`) with client-side offline caching
* Exact-match CORS allowlist + constant-time `X-API-Key` authentication
* Static hosting of the standalone **NUTRO LK** web app at `/nutro/` (source maintained separately at `thebillybats1-glitch/NUTRO`)

To connect a device, open **Settings and sync → Full-App Sync (Cloudflare D1)**, enter your Worker `API_KEY` secret, tap **Test**, then **Save D1**.

</details>

<details>
<summary><strong>Optional Supabase Cloud Sync (<code>stoich_sync</code>)</strong></summary>

Run the following SQL once in your Supabase SQL editor to provision the isolated sync table with Row-Level Security:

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

*Note: Existing **ColdStarter Schema v2 JSON backups** can be imported directly via **Settings → Local JSON backup**, preserving historical module fields cleanly.*

</details>

<details>
<summary><strong>Android Release Signing Secrets</strong></summary>

To publish signed `Stoich.apk` artifacts via `.github/workflows/release.yml` on `v*` tags, configure the following GitHub repository secrets from your release keystore:

* `ANDROID_KEYSTORE_BASE64`
* `ANDROID_KEYSTORE_PASSWORD`
* `ANDROID_KEY_ALIAS`
* `ANDROID_KEY_PASSWORD`

</details>

---

## Roadmap

| Phase | Scope | Status |
| :--- | :--- | :---: |
| **Phase 0** | Standalone `stoich` repo, Capacitor 6 Android rebrand, unified `window.StoichModules` contract, `stoich_sync` | Complete |
| **Phase 1** | **NUTRO LK v1.0** — built and split out to standalone Cloudflare `/nutro/` static subsection (`thebillybats1-glitch/NUTRO`) | Split Out |
| **Phase 2** | **Physical Chemistry (`modules/pchem/`)**: Formula parser, equation balancer, buffers, exact acid-base pH, titration analyzer, Beer-Lambert calibration, Gibbs $\Delta G$, rate laws SVG curves | Complete |
| **Phase 3** | **Organic Mechanisms (`modules/orgo/`)**: $360 \times 240$ declarative JSON graphs, $2e^-$ & $1e^-$ curved-arrow SVG canvas, 20 decks + SM-2 | Complete |
| **Phase 4** | **Lab Reading & Note Scanner (`modules/lab-scan/`)**: Bundled offline ML Kit Android plugin, 7-segment LCD + multi-line Lab Note parser, replicate stats, PChem/Orgo/Protocol handoffs & CSV/MD export | Complete |
| **Phase 5** | **Connected Lab Workbench & Full D1 Sync**: Active Experiment Runs / Dossier, live Lab Note action chips, `shell_entries` full-app Cloudflare D1 sync, offline compound lookup cache, bench timer presets | Complete |
