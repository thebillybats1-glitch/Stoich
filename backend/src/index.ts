import { Hono } from "hono";
import { cors } from "hono/cors";
import {
  ModuleIdSchema,
  ShellEntityTypeSchema,
  ShellSyncBatchSchema,
  SyncBatchSchema,
} from "./schemas";

type AppContext = {
  Bindings: Env;
  Variables: {
    userId: string;
  };
};

interface CompoundRow {
  id: string;
  formula: string;
  iupac_name: string;
  cas_number: string;
  molar_mass: number;
  smiles: string;
  pka: number | null;
  bp_c: number | null;
  mp_c: number | null;
  density: number | null;
  thermo_json: string;
  updated_at: number;
}

interface FoodRow {
  id: string;
  name: string;
  category: string;
  serving_g: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  micronutrients_json: string;
  bioavailability_json: string;
  updated_at: number;
}

interface ModuleEntryRow {
  id: string;
  user_id: string;
  module_id: string;
  entry_type: string;
  title: string;
  payload_json: string;
  updated_at: number;
  deleted_at: number | null;
}

interface ShellEntryRow {
  id: string;
  user_id: string;
  entity_type: string;
  title: string;
  payload_json: string;
  updated_at: number;
  deleted_at: number | null;
}

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const DEFAULT_USER_ID = "demo-user";
const CAS_PATTERN = /^\d{2,7}-\d{2}-\d$/;
const USER_ID_PATTERN = /^[A-Za-z0-9._:-]{1,64}$/;

const COMPOUND_COLUMNS =
  "id, formula, iupac_name, cas_number, molar_mass, smiles, pka, bp_c, mp_c, density, thermo_json, updated_at";
const FOOD_COLUMNS =
  "id, name, category, serving_g, kcal, protein_g, carbs_g, fat_g, micronutrients_json, bioavailability_json, updated_at";
const ENTRY_COLUMNS =
  "id, user_id, module_id, entry_type, title, payload_json, updated_at, deleted_at";

function parsePagination(
  rawLimit: string | undefined,
  rawOffset: string | undefined,
  defaultLimit = DEFAULT_LIMIT
): { limit: number; offset: number } | { error: string } {
  const limit = rawLimit === undefined || rawLimit === "" ? defaultLimit : Number(rawLimit);
  const offset = rawOffset === undefined || rawOffset === "" ? 0 : Number(rawOffset);

  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return { error: `limit must be an integer between 1 and ${MAX_LIMIT}` };
  }
  if (!Number.isInteger(offset) || offset < 0) {
    return { error: "offset must be a non-negative integer" };
  }
  return { limit, offset };
}

function escapeLikePrefix(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function verifyApiKey(provided: string, expected: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function resolveAllowedOrigin(requestOrigin: string, configured: string): string | null {
  if (!requestOrigin) return null;
  const allowed = configured
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
  return allowed.includes(requestOrigin) ? requestOrigin : null;
}

const app = new Hono<AppContext>();

// CORS allowlist (comma-separated origins in ALLOWED_ORIGIN var in wrangler.toml)
app.use(
  "/api/*",
  cors({
    origin: (origin, c) => resolveAllowedOrigin(origin, c.env.ALLOWED_ORIGIN),
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "X-API-Key", "X-User-Id"],
    maxAge: 86400,
  })
);

// Public health check: lightweight SELECT 1 against D1
app.get("/api/health", async (c) => {
  const row = await c.env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
  return c.json({
    ok: row?.ok === 1,
    service: "stoich-backend",
    timestamp: Date.now(),
  });
});

// Constant-time X-API-Key authentication for all remaining /api/* endpoints
app.use("/api/*", async (c, next) => {
  const expectedKey = c.env.API_KEY;
  if (!expectedKey) {
    console.error(JSON.stringify({ message: "API_KEY secret is not configured" }));
    return c.json({ error: "Server auth is not configured" }, 500);
  }

  const providedKey = c.req.header("X-API-Key");
  if (!providedKey || !(await verifyApiKey(providedKey, expectedKey))) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  const rawUserId = c.req.header("X-User-Id")?.trim();
  if (rawUserId && !USER_ID_PATTERN.test(rawUserId)) {
    return c.json({ error: "Invalid X-User-Id header format" }, 400);
  }

  c.set("userId", rawUserId || DEFAULT_USER_ID);
  await next();
});

// GET /api/compounds?q=&limit=20&offset=0
// Indexed lookup by exact formula, exact cas_number, or prefix match on iupac_name (NOCASE).
app.get("/api/compounds", async (c) => {
  const page = parsePagination(c.req.query("limit"), c.req.query("offset"), DEFAULT_LIMIT);
  if ("error" in page) return c.json({ error: page.error }, 400);

  const q = c.req.query("q")?.trim() ?? "";
  let results: CompoundRow[];

  if (!q) {
    const res = await c.env.DB.prepare(
      `SELECT ${COMPOUND_COLUMNS} FROM compounds ORDER BY iupac_name ASC LIMIT ? OFFSET ?`
    )
      .bind(page.limit, page.offset)
      .all<CompoundRow>();
    results = res.results;
  } else if (CAS_PATTERN.test(q)) {
    const res = await c.env.DB.prepare(
      `SELECT ${COMPOUND_COLUMNS} FROM compounds WHERE cas_number = ? LIMIT ? OFFSET ?`
    )
      .bind(q, page.limit, page.offset)
      .all<CompoundRow>();
    results = res.results;
  } else {
    const likePrefix = `${escapeLikePrefix(q)}%`;
    const res = await c.env.DB.prepare(
      `SELECT ${COMPOUND_COLUMNS} FROM compounds WHERE formula = ?
       UNION
       SELECT ${COMPOUND_COLUMNS} FROM compounds WHERE iupac_name LIKE ? ESCAPE '\\'
       ORDER BY iupac_name ASC
       LIMIT ? OFFSET ?`
    )
      .bind(q, likePrefix, page.limit, page.offset)
      .all<CompoundRow>();
    results = res.results;
  }

  const items = results.map(({ thermo_json, ...rest }) => ({
    ...rest,
    thermo: safeJsonParse(thermo_json),
  }));

  return c.json({
    items,
    limit: page.limit,
    offset: page.offset,
    has_more: items.length === page.limit,
  });
});

// GET /api/foods?q=&category=&limit=20&offset=0
// Indexed prefix lookup by name and/or exact filter by category.
app.get("/api/foods", async (c) => {
  const page = parsePagination(c.req.query("limit"), c.req.query("offset"), DEFAULT_LIMIT);
  if ("error" in page) return c.json({ error: page.error }, 400);

  const q = c.req.query("q")?.trim() ?? "";
  const category = c.req.query("category")?.trim() ?? "";
  let results: FoodRow[];

  if (category && q) {
    const likePrefix = `${escapeLikePrefix(q)}%`;
    const res = await c.env.DB.prepare(
      `SELECT ${FOOD_COLUMNS} FROM food_items
       WHERE category = ? AND name LIKE ? ESCAPE '\\'
       ORDER BY name ASC LIMIT ? OFFSET ?`
    )
      .bind(category, likePrefix, page.limit, page.offset)
      .all<FoodRow>();
    results = res.results;
  } else if (category) {
    const res = await c.env.DB.prepare(
      `SELECT ${FOOD_COLUMNS} FROM food_items
       WHERE category = ?
       ORDER BY name ASC LIMIT ? OFFSET ?`
    )
      .bind(category, page.limit, page.offset)
      .all<FoodRow>();
    results = res.results;
  } else if (q) {
    const likePrefix = `${escapeLikePrefix(q)}%`;
    const res = await c.env.DB.prepare(
      `SELECT ${FOOD_COLUMNS} FROM food_items
       WHERE name LIKE ? ESCAPE '\\'
       ORDER BY name ASC LIMIT ? OFFSET ?`
    )
      .bind(likePrefix, page.limit, page.offset)
      .all<FoodRow>();
    results = res.results;
  } else {
    const res = await c.env.DB.prepare(
      `SELECT ${FOOD_COLUMNS} FROM food_items ORDER BY name ASC LIMIT ? OFFSET ?`
    )
      .bind(page.limit, page.offset)
      .all<FoodRow>();
    results = res.results;
  }

  const items = results.map(({ micronutrients_json, bioavailability_json, ...rest }) => ({
    ...rest,
    micronutrients: safeJsonParse(micronutrients_json),
    bioavailability: safeJsonParse(bioavailability_json),
  }));

  return c.json({
    items,
    limit: page.limit,
    offset: page.offset,
    has_more: items.length === page.limit,
  });
});

// GET /api/entries?module=&since=<unix_ms>&limit=50&offset=0
// Delta sync endpoint backed by idx_entries_sync (user_id, updated_at) and
// idx_entries_module (user_id, module_id, updated_at). Includes tombstones (deleted_at).
app.get("/api/entries", async (c) => {
  const page = parsePagination(c.req.query("limit"), c.req.query("offset"), MAX_LIMIT);
  if ("error" in page) return c.json({ error: page.error }, 400);

  const rawSince = c.req.query("since");
  const since = rawSince === undefined || rawSince === "" ? 0 : Number(rawSince);
  if (!Number.isInteger(since) || since < 0) {
    return c.json({ error: "since must be a non-negative Unix timestamp in milliseconds" }, 400);
  }

  const rawModule = c.req.query("module")?.trim();
  const userId = c.get("userId");
  let results: ModuleEntryRow[];

  if (rawModule) {
    const parsedModule = ModuleIdSchema.safeParse(rawModule);
    if (!parsedModule.success) {
      return c.json({ error: "module must be one of: pchem, orgo, nutro, lab-scan" }, 400);
    }
    const res = await c.env.DB.prepare(
      `SELECT ${ENTRY_COLUMNS} FROM module_entries
       WHERE user_id = ? AND module_id = ? AND updated_at > ?
       ORDER BY updated_at ASC, id ASC LIMIT ? OFFSET ?`
    )
      .bind(userId, parsedModule.data, since, page.limit, page.offset)
      .all<ModuleEntryRow>();
    results = res.results;
  } else {
    const res = await c.env.DB.prepare(
      `SELECT ${ENTRY_COLUMNS} FROM module_entries
       WHERE user_id = ? AND updated_at > ?
       ORDER BY updated_at ASC, id ASC LIMIT ? OFFSET ?`
    )
      .bind(userId, since, page.limit, page.offset)
      .all<ModuleEntryRow>();
    results = res.results;
  }

  const items = results.map(({ payload_json, ...rest }) => ({
    ...rest,
    payload: safeJsonParse(payload_json),
  }));
  const nextSince = items.reduce((max, row) => (row.updated_at > max ? row.updated_at : max), since);

  return c.json({
    user_id: userId,
    items,
    next_since: nextSince,
    limit: page.limit,
    offset: page.offset,
    has_more: items.length === page.limit,
  });
});

// POST /api/entries/sync
// Batch LWW upsert via D1 db.batch(); validates each module payload with Zod before hitting D1.
app.post("/api/entries/sync", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = SyncBatchSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "Payload validation failed",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  const userId = c.get("userId");
  const upsertStmt = c.env.DB.prepare(
    `INSERT INTO module_entries (id, user_id, module_id, entry_type, title, payload_json, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       module_id = excluded.module_id,
       entry_type = excluded.entry_type,
       title = excluded.title,
       payload_json = excluded.payload_json,
       updated_at = excluded.updated_at,
       deleted_at = excluded.deleted_at
     WHERE excluded.updated_at > module_entries.updated_at
       AND module_entries.user_id = excluded.user_id`
  );

  const statements = parsed.data.entries.map((entry) =>
    upsertStmt.bind(
      entry.id,
      userId,
      entry.module_id,
      entry.entry_type,
      entry.title,
      JSON.stringify(entry.payload),
      entry.updated_at,
      entry.deleted_at ?? null
    )
  );

  const batchResults = await c.env.DB.batch(statements);
  let applied = 0;
  let skipped = 0;

  const results = parsed.data.entries.map((entry, idx) => {
    const changes = batchResults[idx]?.meta?.changes ?? 0;
    const status = changes > 0 ? "applied" : "skipped_stale_or_conflict";
    if (changes > 0) applied += 1;
    else skipped += 1;
    return { id: entry.id, module_id: entry.module_id, updated_at: entry.updated_at, status };
  });

  console.log(
    JSON.stringify({
      message: "entries_synced",
      user_id: userId,
      total: parsed.data.entries.length,
      applied,
      skipped,
    })
  );

  return c.json({
    user_id: userId,
    synced_at: Date.now(),
    applied,
    skipped,
    results,
  });
});

// GET /api/shell?type=&since=<unix_ms>&limit=50&offset=0
// Delta sync for shell entities (settings, habits, todos, routines, reminders, journal, experiments)
app.get("/api/shell", async (c) => {
  const page = parsePagination(c.req.query("limit"), c.req.query("offset"), MAX_LIMIT);
  if ("error" in page) return c.json({ error: page.error }, 400);

  const rawSince = c.req.query("since");
  const since = rawSince === undefined || rawSince === "" ? 0 : Number(rawSince);
  if (!Number.isInteger(since) || since < 0) {
    return c.json({ error: "since must be a non-negative Unix timestamp in milliseconds" }, 400);
  }

  const rawType = c.req.query("type")?.trim();
  const userId = c.get("userId");
  let results: ShellEntryRow[];

  if (rawType) {
    const parsedType = ShellEntityTypeSchema.safeParse(rawType);
    if (!parsedType.success) {
      return c.json({ error: "Invalid entity type" }, 400);
    }
    const res = await c.env.DB.prepare(
      `SELECT id, user_id, entity_type, title, payload_json, updated_at, deleted_at
       FROM shell_entries
       WHERE user_id = ? AND entity_type = ? AND updated_at > ?
       ORDER BY updated_at ASC, id ASC LIMIT ? OFFSET ?`
    )
      .bind(userId, parsedType.data, since, page.limit, page.offset)
      .all<ShellEntryRow>();
    results = res.results;
  } else {
    const res = await c.env.DB.prepare(
      `SELECT id, user_id, entity_type, title, payload_json, updated_at, deleted_at
       FROM shell_entries
       WHERE user_id = ? AND updated_at > ?
       ORDER BY updated_at ASC, id ASC LIMIT ? OFFSET ?`
    )
      .bind(userId, since, page.limit, page.offset)
      .all<ShellEntryRow>();
    results = res.results;
  }

  const items = results.map(({ payload_json, ...rest }) => ({
    ...rest,
    payload: safeJsonParse(payload_json),
  }));
  const nextSince = items.reduce((max, row) => (row.updated_at > max ? row.updated_at : max), since);

  return c.json({
    user_id: userId,
    items,
    next_since: nextSince,
    limit: page.limit,
    offset: page.offset,
    has_more: items.length === page.limit,
  });
});

// POST /api/shell/sync
// Batch LWW upsert for full-app shell entities
app.post("/api/shell/sync", async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = ShellSyncBatchSchema.safeParse(body);
  if (!parsed.success) {
    return c.json(
      {
        error: "Payload validation failed",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400
    );
  }

  const userId = c.get("userId");
  const upsertStmt = c.env.DB.prepare(
    `INSERT INTO shell_entries (id, user_id, entity_type, title, payload_json, updated_at, deleted_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       entity_type = excluded.entity_type,
       title = excluded.title,
       payload_json = excluded.payload_json,
       updated_at = excluded.updated_at,
       deleted_at = excluded.deleted_at
     WHERE excluded.updated_at > shell_entries.updated_at
       AND shell_entries.user_id = excluded.user_id`
  );

  const statements = parsed.data.entries.map((entry) =>
    upsertStmt.bind(
      entry.id,
      userId,
      entry.entity_type,
      entry.title,
      JSON.stringify(entry.payload),
      entry.updated_at,
      entry.deleted_at ?? null
    )
  );

  const batchResults = await c.env.DB.batch(statements);
  let applied = 0;
  let skipped = 0;
  const results = parsed.data.entries.map((entry, idx) => {
    const changes = batchResults[idx]?.meta?.changes ?? 0;
    const status = changes > 0 ? "applied" : "skipped_stale_or_conflict";
    if (changes > 0) applied += 1;
    else skipped += 1;
    return { id: entry.id, entity_type: entry.entity_type, updated_at: entry.updated_at, status };
  });

  return c.json({
    user_id: userId,
    synced_at: Date.now(),
    applied,
    skipped,
    results,
  });
});

app.notFound((c) => c.json({ error: "Not found" }, 404));

app.onError((err, c) => {
  console.error(
    JSON.stringify({
      message: "unhandled_error",
      path: new URL(c.req.url).pathname,
      error: err.message,
    })
  );
  return c.json({ error: "Internal server error" }, 500);
});

export default app satisfies ExportedHandler<Env>;
