-- Migration 0002: Unified shell_entries table for full-app Cloudflare D1 sync
-- Keeps existing module_entries table untouched for zero-risk rollout.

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
