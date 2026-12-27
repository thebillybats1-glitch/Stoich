-- Migration 0004: Covering keyset-pagination indexes on module_entries
-- Matches ORDER BY updated_at ASC, id ASC to avoid SQLite temp B-tree sorts.

CREATE INDEX IF NOT EXISTS idx_entries_sync_v2 ON module_entries (user_id, updated_at, id);
CREATE INDEX IF NOT EXISTS idx_entries_module_v2 ON module_entries (user_id, module_id, updated_at, id);
