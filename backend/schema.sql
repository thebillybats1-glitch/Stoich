-- Stoich D1 (SQLite) Hybrid Schema
-- Optimized for $0-tier indexed lookups (avoiding full-table scans) and delta sync.

PRAGMA foreign_keys = ON;

-- 1. Reference compounds table (pchem & orgo)
CREATE TABLE IF NOT EXISTS compounds (
  id TEXT PRIMARY KEY,
  formula TEXT NOT NULL,
  iupac_name TEXT NOT NULL COLLATE NOCASE,
  cas_number TEXT NOT NULL UNIQUE,
  molar_mass REAL NOT NULL,
  smiles TEXT NOT NULL,
  pka REAL,
  bp_c REAL,
  mp_c REAL,
  density REAL,
  thermo_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_compounds_formula ON compounds (formula);
CREATE INDEX IF NOT EXISTS idx_compounds_iupac ON compounds (iupac_name);
CREATE INDEX IF NOT EXISTS idx_compounds_cas ON compounds (cas_number);

-- 2. Reference food items table (nutro)
CREATE TABLE IF NOT EXISTS food_items (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,
  category TEXT NOT NULL,
  serving_g REAL NOT NULL,
  kcal REAL NOT NULL,
  protein_g REAL NOT NULL,
  carbs_g REAL NOT NULL,
  fat_g REAL NOT NULL,
  micronutrients_json TEXT NOT NULL DEFAULT '{}',
  bioavailability_json TEXT NOT NULL DEFAULT '{}',
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_food_name ON food_items (name);
CREATE INDEX IF NOT EXISTS idx_food_category ON food_items (category);
CREATE INDEX IF NOT EXISTS idx_food_category_name ON food_items (category, name);

-- 3. Unified offline-first sync table (pchem, orgo, nutro, lab-scan)
CREATE TABLE IF NOT EXISTS module_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  module_id TEXT NOT NULL CHECK (module_id IN ('pchem', 'orgo', 'nutro', 'lab-scan')),
  entry_type TEXT NOT NULL,
  title TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_entries_sync ON module_entries (user_id, updated_at);
CREATE INDEX IF NOT EXISTS idx_entries_module ON module_entries (user_id, module_id, updated_at);
CREATE INDEX IF NOT EXISTS idx_entries_sync_v2 ON module_entries (user_id, updated_at, id);
CREATE INDEX IF NOT EXISTS idx_entries_module_v2 ON module_entries (user_id, module_id, updated_at, id);

-- 4. File & OCR metadata table (lab-scan)
CREATE TABLE IF NOT EXISTS scan_assets (
  id TEXT PRIMARY KEY,
  entry_id TEXT NOT NULL REFERENCES module_entries(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  ocr_text TEXT,
  extracted_json TEXT,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_scans_entry ON scan_assets (entry_id);
CREATE INDEX IF NOT EXISTS idx_scans_user ON scan_assets (user_id, updated_at);

-- 5. Unified shell sync table (settings, habits, todos, routines, reminders, journal, experiments)
CREATE TABLE IF NOT EXISTS shell_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  entity_type TEXT NOT NULL CHECK (
    entity_type IN ('setting', 'habit', 'todo', 'routine', 'reminder', 'journal', 'experiment')
  ),
  title TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_shell_sync ON shell_entries (user_id, updated_at, id);

-- 6. R2 Photo Vault metadata table (compressed OCR thumbnails attached to readings/notes)
CREATE TABLE IF NOT EXISTS scan_photos (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  target_type TEXT NOT NULL CHECK (
    target_type IN ('reading', 'note', 'experiment', 'other')
  ),
  target_id TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  mime_type TEXT NOT NULL CHECK (
    mime_type IN ('image/jpeg', 'image/webp', 'image/png')
  ),
  size_bytes INTEGER NOT NULL,
  width INTEGER,
  height INTEGER,
  ocr_text TEXT,
  caption TEXT,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
);

CREATE INDEX IF NOT EXISTS idx_scan_photos_user ON scan_photos (user_id, updated_at, id);
CREATE INDEX IF NOT EXISTS idx_scan_photos_target ON scan_photos (user_id, target_type, target_id);
