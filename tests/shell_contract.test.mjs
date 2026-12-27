import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const contract = require(resolve(root, 'www/storageContract.js'));

function loadNoteActions() {
  const code = readFileSync(resolve(root, 'www/noteActions.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(code, sandbox);
  return sandbox.window.StoichNoteActions;
}

describe('StoichContract — Unified Sync & Storage Contract', () => {
  it('upgrades legacy scalar cursors to composite { ts, id } keyset cursors', () => {
    assert.deepEqual(contract.normalizeCursor(1766710800000), { ts: 1766710800000, id: '' });
    assert.deepEqual(contract.normalizeCursor({ ts: 12345, id: 'abc' }), { ts: 12345, id: 'abc' });
    assert.deepEqual(contract.normalizeCursor(null), { ts: 0, id: '' });
    assert.deepEqual(contract.normalizeCursor(-50), { ts: 0, id: '' });
  });

  it('scopes entry IDs deterministically per user without cross-user collisions', () => {
    const a = contract.makeScopedEntryId('user-a', 'pchem', 'pinned_calc', 'calc_1');
    const b = contract.makeScopedEntryId('user-b', 'pchem', 'pinned_calc', 'calc_1');
    assert.notEqual(a, b);
    assert.equal(a, contract.makeScopedEntryId('user-a', 'pchem', 'pinned_calc', 'calc_1'));
    assert.match(a, /^[A-Za-z0-9._:-]{1,128}$/);
  });

  it('round-trips all 4 modules losslessly including experimentId links', () => {
    const now = 1766750000000;
    const state = {
      modules: {
        pchem: {
          pinnedCalcs: [
            {
              id: 'pc_1',
              calcType: 'titration',
              title: 'Acetic Acid Titration',
              inputs: { rawText: '0 2.88\n25 8.72' },
              units: {},
              resultSummary: 'V_eq = 25.00 mL',
              note: 'Run 1',
              experimentId: 'exp_01',
              createdAt: now - 1000,
              updatedAt: now,
              deletedAt: null,
            },
          ],
          customConstants: {
            rc_1: {
              id: 'rc_1',
              name: 'EDTA',
              kind: 'reagent_mw',
              formula: 'C10H16N2O8',
              value: 292.24,
              unit: 'g/mol',
              updatedAt: now,
              deletedAt: null,
            },
          },
        },
        orgo: {
          deckProgress: {
            sn2_01: { attempts: 3, firstTryPasses: 2, completions: 2, bestTimeMs: 14500, updatedAt: now },
          },
          sm2Schedule: {
            sn2_01: { easeFactor: 2.6, intervalDays: 6, repetitions: 2, dueDate: '2027-01-02', lastReviewedAt: now, updatedAt: now },
          },
        },
        lab: {
          readings: [
            {
              id: 'lab_1',
              value: 8.72,
              unit: 'pH',
              instrumentType: 'ph_meter',
              sampleLabel: '25.0 mL eq',
              sessionTag: 'Exp 01',
              wavelengthNm: null,
              tempC: 25.0,
              source: 'ocr',
              note: 'Stable',
              experimentId: 'exp_01',
              timestamp: now,
              updatedAt: now,
              deletedAt: null,
            },
          ],
        },
        nutro: {
          settings: {
            profileId: 'lk_male_avg',
            dietMode: 'non_veg',
            includeDairyInStrictVeg: false,
            soakedPulses: true,
            teaCoffeeWithMeals: false,
            greensPrep: 'raw_sambola',
            plateMode: 'realistic',
            retailer: 'best_mix',
            horizonDays: 7,
            updatedAt: now,
          },
          priceOverrides: {},
          savedPlans: [],
        },
      },
    };

    const rows = contract.extractModuleEntries(state, 'alice');
    assert.equal(rows.length, 6);

    const { patchModules, hasModuleChanges } = contract.applyRemoteModuleEntries(rows);
    assert.equal(hasModuleChanges, true);
    assert.equal(patchModules.pchem.pinnedCalcs[0].experimentId, 'exp_01');
    assert.equal(patchModules.lab.readings[0].experimentId, 'exp_01');
    assert.equal(patchModules.orgo.sm2Schedule.sn2_01.intervalDays, 6);
    assert.equal(patchModules.nutro.settings.horizonDays, 7);
  });

  it('round-trips shell entities across settings, habits, todos, experiments, and journal', () => {
    const now = 1766750000000;
    const state = {
      settings: { name: 'Billy', activeExperimentId: 'exp_01', updatedAt: now },
      habits: [{ id: 'h1', name: 'Bench Prep', checkins: { '2026-12-27': 1 }, updatedAt: now, deletedAt: null }],
      todos: [{ id: 't1', text: 'Calibrate pH probe', completed: false, createdAt: now, updatedAt: now, deletedAt: null }],
      routines: [],
      reminders: [],
      experiments: [{ id: 'exp_01', title: 'Exp 01', objective: 'Titration', status: 'active', createdAt: now, updatedAt: now, deletedAt: null }],
      journal: { '2026-12-27': { mood: 'focused', note: 'pH 4.76 acetate', updatedAt: now } },
    };

    const rows = contract.extractShellEntries(state, 'alice');
    assert.equal(rows.length, 5);

    const { patch, hasChanges } = contract.applyRemoteShellEntries(rows, state);
    assert.equal(hasChanges, true);
    assert.equal(patch.settings.activeExperimentId, 'exp_01');
    assert.equal(patch.experiments[0].title, 'Exp 01');
    assert.equal(patch.journal['2026-12-27'].note, 'pH 4.76 acetate');
    assert.equal('_dayKey' in patch.journal['2026-12-27'], false);
  });
});

describe('StoichNoteActions — Live Lab Note Detector', () => {
  const noteActions = loadNoteActions();

  it('detects buffer, molarity, timer, and Orgo actions cleanly', () => {
    const chips = noteActions.detectNoteActions(`
      Acetate buffer pH 4.76 at 25 °C
      1.25 g NaCl in 250 mL
      Reflux 30 min
      SN2 backside attack with NaCN
    `);
    const ids = chips.map((c) => c.id);
    assert.ok(ids.includes('buffer'));
    assert.ok(ids.includes('molarity'));
    assert.ok(ids.includes('timer_30'));
    assert.ok(ids.includes('orgo_sn2'));
  });

  it('completes quickly on adversarial whitespace-heavy notes (no ReDoS)', () => {
    const bomb = '12.5 mL' + ' '.repeat(6000) + 'X\n' + '0.1 mM' + ' '.repeat(6000) + 'Y';
    const t0 = performance.now();
    const chips = noteActions.detectNoteActions(bomb);
    const elapsed = performance.now() - t0;
    assert.ok(elapsed < 50, `Expected <50ms, took ${elapsed.toFixed(1)}ms`);
    assert.equal(chips.length, 0);
  });
});
