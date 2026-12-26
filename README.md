# Stoich — Offline-First Chemistry Workbench

> **Release:** `v1.0.0` (Updated December 26, 2026) · **Android App ID:** `app.stoich.android` · **100% Offline-First PWA + Capacitor 6 APK**

**Stoich** is a 100% offline-first chemistry workbench PWA and Capacitor Android app. It brings together modular **Physical Chemistry**, **Organic Mechanisms**, and **Lab Reading Scanner** islands alongside daily **Protocol** tracking and lab **Log** workflows — running locally in the browser and Android WebView with zero runtime CDN calls.

* **Live Demo (GitHub Pages):** https://thebillybats1-glitch.github.io/Stoich/
* **Android APK (Signed Release):** https://github.com/thebillybats1-glitch/Stoich/releases/latest
* **Changelog:** [CHANGELOG.md](./CHANGELOG.md)
* **Master Roadmap:** [ROADMAP.md](./ROADMAP.md)

---

## Chemistry Workbench Modules

All three chemistry islands compile to lazy-loaded IIFE bundles under `www/modules/*`, communicate with the vanilla-JS shell via the `window.StoichModules[id]` contract, and run completely offline.

| Module | Path | Capabilities | Tests |
|---|---|---|---|
| **Physical Chemistry** | `modules/pchem/` | 118-element IUPAC nested/hydrate/coordination formula parser, exact BigInt RREF equation balancer, limiting reagent & yield, solve-for-any-variable dilution/molarity/molality/ppm & Henderson-Hasselbalch buffers, Gibbs/Equilibrium/0th–2nd-order SVG kinetics curves & Arrhenius | `11/11` Vitest |
| **Organic Mechanisms** | `modules/orgo/` | 20 validated mechanisms across 6 decks ($S_N2$, $S_N1$, $E2$, $E1$, Alkene Addition incl. 1e⁻ radical HBr, EAS), `360×240` SVG curved-arrow canvas (2e⁻ full-head & 1e⁻ fish-hook arrows), Watch/Practice/Exam modes, build-time valence/charge validator, SM-2 spaced repetition | `7/7` Vitest |
| **Lab Reading Scanner** | `modules/lab-scan/` + `LabOcrPlugin.java` | Bundled offline `com.google.mlkit:text-recognition:16.0.1` Android plugin, 7-segment LCD sanitizer, unit-aware parser, manual web fallback, replicate stats ($n$, mean ± SD, %RSD), one-tap **Send to PChem**, CSV/Markdown/Lab Note exports | `4/4` Vitest |

### Navigation & Offline Design System
* **3-Tab Shell:** **Workbench · Log · Protocol** (`Workbench` default) with hold/right-click quick switchers (`Workbench`: PChem / Orgo / Lab Scanner / Hub; `Log`: Notes / Readings / Score; `Protocol`: Habits / Tasks / Timers).
* **Offline Typography & Theme:** Local `IBM Plex Sans` (400/500/600) and `IBM Plex Mono` (400/500) Latin WOFF2 fonts bundled in `www/fonts/` (`font-src 'self'` CSP), calibrated dark graphite surfaces (`#0E0F12` / `#121417` / `#181A1F` / `#22252B`), phosphor-emerald accent (`#34C38F`), tabular numerals, WCAG AA contrast (`≥ 4.5:1`), and custom molecular balance web/Android icons and dark splash screens.

---

## Local-First Architecture

```mermaid
flowchart LR
  subgraph Shell["Stoich Shell (www/) — Vanilla JS · Hash Router · Strict CSP"]
    NAV["3 Tabs: Workbench · Log · Protocol"]
    SW["Service Worker (sw.js + precache-list.js)"]
    SYNC["Schema v2 Deterministic Merge (mergeStates)"]
  end

  subgraph Islands["Lazy-Loaded Chemistry Islands (www/modules/*)"]
    PCHEM["modules/pchem<br/>Pure TS Calculators"]
    ORGO["modules/orgo<br/>SVG + JSON Mechanisms"]
    LAB["modules/lab-scan<br/>Bundled ML Kit OCR"]
  end

  subgraph Storage["Storage & Delivery"]
    SUPA["Supabase (stoich_sync)<br/>Compact User State Only"]
    TARGETS["GitHub Pages PWA + Capacitor 6 Android APK"]
  end

  NAV --> Islands
  Shell --> SYNC --> SUPA
  Shell --> SW --> TARGETS
```

### Engineering Guardrails
1. **100% Offline-First:** Zero runtime CDN calls (no remote fonts, no analytics). All `11` offline assets (5 local IBM Plex WOFF2 fonts + all built `www/modules/{pchem,orgo,lab-scan}/*` bundles, ~`0.21 MB` module payload) are precached via SHA-256 `www/precache-list.js`.
2. **Relative Paths Only:** All assets resolve via `./` and Vite `base: './'`, running identically on `github.io/Stoich/`, custom domains, and Capacitor's `https://localhost`.
3. **Deterministic Schema v2 Sync:** Compact user-mutable state under `state.modules.{pchem,orgo,lab}` syncs to Supabase (`stoich_sync`) with LWW timestamps and soft-delete tombstones. Legacy `state.modules.nutro` data in existing backups/cloud rows is passively preserved on merge without shipping the retired module inside the app.

---

## Optional Cloudflare Test Backend (`backend/`)

This repository also includes a standalone `$0`-tier **Cloudflare Workers + Hono + D1 (SQLite)** test backend in [`backend/`](./backend/README.md) providing indexed reference lookups, delta sync, and static asset hosting at `/nutro/` for the standalone NUTRO LK web app (source maintained separately at `thebillybats1-glitch/NUTRO`).

---

## Development & Build

### Prerequisites
* Node.js 20+ (22 recommended)
* Java 17 (Temurin) + Android SDK (for local APK builds; CI builds automatically via GitHub Actions)

### Commands
```bash
# Install root Capacitor + all 3 chemistry module dependencies
npm ci
npm --prefix modules/pchem ci
npm --prefix modules/orgo ci
npm --prefix modules/lab-scan ci

# Run all unit tests across all 3 modules (22/22 Vitest)
npm test

# Build all chemistry modules into www/modules/* and regenerate www/precache-list.js
npm run build

# Sync built web bundle into Capacitor Android project
npx cap sync android
```

---

## Automated CI/CD Workflows

| Workflow | Trigger | Output |
|---|---|---|
| `.github/workflows/deploy-pages.yml` | Push to `main`, manual dispatch, `workflow_call` | Tests & builds all modules, regenerates SW manifest, deploys `www/` to GitHub Pages |
| `.github/workflows/android-build.yml` | Push to `main`, manual dispatch | Tests & builds all modules, syncs Capacitor Android, uploads `stoich-android-debug-apk` artifact |
| `.github/workflows/release.yml` | Git tag `v*`, manual dispatch | Builds & signs `Stoich.apk` using repository secrets, publishes GitHub Release with notes from `CHANGELOG.md` |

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
Existing **ColdStarter Schema v2 JSON backups** can still be imported directly from **Settings → Local JSON backup**, preserving historical module fields cleanly.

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
| **Phase 0** | Standalone `stoich` repo, Capacitor 6 Android rebrand, unified `window.StoichModules` contract, `stoich_sync` | Complete |
| **Phase 1** | **NUTRO LK v1.0** — built and split out to standalone Cloudflare `/nutro/` static subsection (`thebillybats1-glitch/NUTRO`) | Split out |
| **Phase 2** | **Physical Chemistry (`modules/pchem/`)**: Nested/hydrate formula parser, rational equation balancer, buffers, Gibbs ΔG, rate laws SVG curves | Complete |
| **Phase 3** | **Organic Mechanisms (`modules/orgo/`)**: 360×240 declarative JSON graphs, 2e⁻ & 1e⁻ curved-arrow SVG canvas, 20 decks + SM-2 | Complete |
| **Phase 4** | **Lab Reading Scanner (`modules/lab-scan/`)**: Bundled offline ML Kit Android plugin, 7-segment LCD parser, replicate stats, PChem handoff & CSV/MD export | Complete |
