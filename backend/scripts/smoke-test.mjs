import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const backendDir = resolve(__dirname, '..');
const PORT = 8794;
const BASE = `http://127.0.0.1:${PORT}`;

function readApiKey() {
  const raw = readFileSync(resolve(backendDir, '.dev.vars'), 'utf8');
  const line = raw.split(/\r?\n/).find((l) => l.startsWith('API_KEY='));
  assert.ok(line, 'API_KEY missing in backend/.dev.vars');
  return line.slice('API_KEY='.length).trim();
}

async function waitForHealth(timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('wrangler dev did not become healthy in time');
}

// 1. Apply schema, migration 0004, and seed locally
execFileSync('npx', ['wrangler', 'd1', 'execute', 'stoich-db', '--local', '--file=./schema.sql'], {
  cwd: backendDir,
  stdio: 'pipe',
});
execFileSync('npx', ['wrangler', 'd1', 'execute', 'stoich-db', '--local', '--file=./migrations/0004_sync_indexes.sql'], {
  cwd: backendDir,
  stdio: 'pipe',
});
execFileSync('npx', ['wrangler', 'd1', 'execute', 'stoich-db', '--local', '--file=./seed.sql'], {
  cwd: backendDir,
  stdio: 'pipe',
});

// 2. Verify SQLite query plans use B-tree indexes without temp sorts
const planCompound = execFileSync(
  'npx',
  [
    'wrangler',
    'd1',
    'execute',
    'stoich-db',
    '--local',
    '--json',
    '--command',
    "EXPLAIN QUERY PLAN SELECT id FROM compounds WHERE iupac_name >= 'eth' AND iupac_name < 'eti'",
  ],
  { cwd: backendDir, encoding: 'utf8' }
);
assert.match(planCompound, /USING(?: COVERING)? INDEX idx_compounds_iupac/i, 'Compounds prefix search must use idx_compounds_iupac');

const planEntries = execFileSync(
  'npx',
  [
    'wrangler',
    'd1',
    'execute',
    'stoich-db',
    '--local',
    '--json',
    '--command',
    "EXPLAIN QUERY PLAN SELECT id FROM module_entries WHERE user_id = 'demo-user' AND updated_at > 0 ORDER BY updated_at ASC, id ASC LIMIT 50",
  ],
  { cwd: backendDir, encoding: 'utf8' }
);
assert.match(planEntries, /idx_entries_sync_v2/i, 'Entries delta sync must use idx_entries_sync_v2');
assert.doesNotMatch(planEntries, /USE TEMP B-TREE/i, 'Entries delta sync must not use TEMP B-TREE');

const apiKey = readApiKey();
const worker = spawn(
  'npx',
  ['wrangler', 'dev', '--local', '--port', String(PORT), '--log-level', 'error', '--var', 'ALLOWED_USER_IDS:'],
  {
    cwd: backendDir,
    stdio: 'pipe',
    detached: true,
  }
);

let workerStderr = '';
worker.stderr.on('data', (d) => {
  workerStderr += d.toString();
});

try {
  await waitForHealth();

  // Test A: Fail-closed CORS OPTIONS
  const badOpt = await fetch(`${BASE}/api/compounds`, {
    method: 'OPTIONS',
    headers: { Origin: 'https://evil.example' },
  });
  assert.equal(badOpt.status, 403);
  assert.equal(badOpt.headers.get('access-control-allow-origin'), null);
  assert.match(badOpt.headers.get('vary') || '', /Origin/i);

  const okOpt = await fetch(`${BASE}/api/compounds`, {
    method: 'OPTIONS',
    headers: { Origin: 'https://thebillybats1-glitch.github.io' },
  });
  assert.equal(okOpt.status, 204);
  assert.equal(okOpt.headers.get('access-control-allow-origin'), 'https://thebillybats1-glitch.github.io');
  assert.match(okOpt.headers.get('access-control-expose-headers') || '', /ETag/i);
  assert.match(okOpt.headers.get('vary') || '', /Origin/i);

  // Test B: Constant-time auth & compounds range search
  const unauth = await fetch(`${BASE}/api/compounds?q=H2SO4`);
  assert.equal(unauth.status, 401);

  const userId = `smoke-${Date.now()}`;
  const authHeaders = { 'X-API-Key': apiKey, 'X-User-Id': userId };
  const cmpPrefix = await fetch(`${BASE}/api/compounds?q=eth`, { headers: authHeaders });
  assert.equal(cmpPrefix.status, 200);
  assert.match(cmpPrefix.headers.get('cache-control') || '', /max-age=300/);
  const cmpData = await cmpPrefix.json();
  assert.ok(cmpData.items.some((c) => c.iupac_name === 'Ethanol'));

  const oversizeQ = await fetch(`${BASE}/api/compounds?q=${'A'.repeat(150)}`, { headers: authHeaders });
  assert.equal(oversizeQ.status, 400);

  // Test C: Combined /api/sync/delta + same-ms keyset pagination + experimentId round-trip
  const sameTs = Date.now();
  const entryA = `${userId}::smoke_a`;
  const entryB = `${userId}::smoke_b`;
  const pushRes = await fetch(`${BASE}/api/entries/sync`, {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      entries: [
        {
          id: entryA,
          module_id: 'pchem',
          entry_type: 'pinned_calc',
          title: 'Pin A',
          updated_at: sameTs,
          payload: {
            calc_id: 'a',
            calcType: 'formula',
            title: 'Pin A',
            inputs: { formula: 'NaCl' },
            units: {},
            resultSummary: '58.44 g/mol',
            note: '',
            experimentId: 'exp_smoke_1',
            createdAt: sameTs,
          },
        },
        {
          id: entryB,
          module_id: 'lab-scan',
          entry_type: 'lab_reading',
          title: 'pH B',
          updated_at: sameTs,
          payload: {
            reading_id: 'b',
            value: 7.42,
            unit: 'pH',
            instrumentType: 'ph_meter',
            sampleLabel: 'S1',
            sessionTag: 'Run 1',
            wavelengthNm: null,
            tempC: 25,
            source: 'manual',
            note: '',
            experimentId: 'exp_smoke_1',
            timestamp: sameTs,
          },
        },
      ],
    }),
  });
  assert.equal(pushRes.status, 200);
  const pushBody = await pushRes.json();
  assert.equal(pushBody.applied, 2);

  // Page 1 with limit=1 must return entryA, page 2 with keyset cursor must return entryB, page 3 must return 0 items
  const d1 = await (await fetch(`${BASE}/api/sync/delta?entries_ts=0&entries_id=&limit=1`, { headers: authHeaders })).json();
  assert.equal(d1.entries.items.length, 1);
  assert.equal(d1.entries.items[0].id, entryA);
  assert.equal(d1.entries.items[0].payload.experimentId, 'exp_smoke_1');
  assert.equal(d1.entries.has_more, true);

  const cur1 = d1.entries.next_cursor;
  const d2 = await (
    await fetch(
      `${BASE}/api/sync/delta?entries_ts=${cur1.ts}&entries_id=${encodeURIComponent(cur1.id)}&limit=1`,
      { headers: authHeaders }
    )
  ).json();
  assert.equal(d2.entries.items.length, 1);
  assert.equal(d2.entries.items[0].id, entryB);
  assert.equal(d2.entries.items[0].payload.experimentId, 'exp_smoke_1');

  const cur2 = d2.entries.next_cursor;
  const d3 = await (
    await fetch(
      `${BASE}/api/sync/delta?entries_ts=${cur2.ts}&entries_id=${encodeURIComponent(cur2.id)}&limit=50`,
      { headers: authHeaders }
    )
  ).json();
  assert.equal(d3.entries.items.length, 0, 'Keyset cursor must return 0 duplicate items on subsequent clean sync');

  // Test D: R2 Photo Vault magic-byte check, idempotent upload, 304 ETag, cross-user isolation, idempotent DELETE
  const fakeForm = new FormData();
  fakeForm.append('file', new Blob(['not a jpeg'], { type: 'image/jpeg' }), 'fake.jpg');
  fakeForm.append('target_type', 'reading');
  fakeForm.append('target_id', 'r1');
  const fakeRes = await fetch(`${BASE}/api/scans`, { method: 'POST', headers: authHeaders, body: fakeForm });
  assert.equal(fakeRes.status, 415);

  const realJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0xff, 0xd9]);
  const scanId = `scn_smoke_${Date.now()}`;
  const makeRealForm = () => {
    const f = new FormData();
    f.append('file', new Blob([realJpeg], { type: 'image/jpeg' }), `${scanId}.jpg`);
    f.append('id', scanId);
    f.append('target_type', 'reading');
    f.append('target_id', 'r1');
    f.append('updated_at', String(sameTs));
    return f;
  };
  const up1 = await fetch(`${BASE}/api/scans`, { method: 'POST', headers: authHeaders, body: makeRealForm() });
  assert.equal(up1.status, 201);

  const up2 = await fetch(`${BASE}/api/scans`, { method: 'POST', headers: authHeaders, body: makeRealForm() });
  assert.equal(up2.status, 200);
  assert.equal((await up2.json()).status, 'skipped_stale');

  // Cross-user isolation
  const otherGet = await fetch(`${BASE}/api/scans/${scanId}`, {
    headers: { 'X-API-Key': apiKey, 'X-User-Id': 'other-user' },
  });
  assert.equal(otherGet.status, 404);

  // Owner GET + CSP + ETag + 304 If-None-Match
  const ownGet = await fetch(`${BASE}/api/scans/${scanId}`, { headers: authHeaders });
  assert.equal(ownGet.status, 200);
  assert.equal(ownGet.headers.get('content-security-policy'), "default-src 'none'; sandbox");
  assert.equal(ownGet.headers.get('x-content-type-options'), 'nosniff');
  const etag = ownGet.headers.get('etag');
  assert.ok(etag, 'ETag header must be set');

  const notMod = await fetch(`${BASE}/api/scans/${scanId}`, {
    headers: { ...authHeaders, 'If-None-Match': etag },
  });
  assert.equal(notMod.status, 304);

  // Idempotent DELETE
  const del1 = await (await fetch(`${BASE}/api/scans/${scanId}`, { method: 'DELETE', headers: authHeaders })).json();
  assert.equal(del1.ok, true);
  const del2 = await (await fetch(`${BASE}/api/scans/${scanId}`, { method: 'DELETE', headers: authHeaders })).json();
  assert.equal(del2.already_deleted, true);

  console.log('[backend-smoke] All Worker, D1 index, /api/sync/delta, CORS, and R2 guardrail tests PASSED.');
} catch (err) {
  console.error('[backend-smoke] Worker stderr:', workerStderr);
  throw err;
} finally {
  try {
    if (worker.pid) process.kill(-worker.pid, 'SIGTERM');
  } catch {}
  try {
    worker.kill('SIGKILL');
  } catch {}
}
process.exit(0);
