CREATE TABLE IF NOT EXISTS starter_weiyu_snapshots (
  account_id TEXT PRIMARY KEY,
  revision INTEGER NOT NULL DEFAULT 1,
  checksum TEXT NOT NULL,
  snapshot_json TEXT NOT NULL,
  updated INTEGER NOT NULL,
  FOREIGN KEY (account_id) REFERENCES starter_accounts(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS starter_weiyu_snapshots_updated ON starter_weiyu_snapshots(updated);
