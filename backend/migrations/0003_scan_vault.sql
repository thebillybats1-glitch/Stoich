-- Migration 0003: R2 Photo Vault metadata table for compressed lab-scan & lab-note photos
-- Keeps existing scan_assets table intact for backwards compatibility.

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
