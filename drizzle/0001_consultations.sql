CREATE TABLE IF NOT EXISTS consultations (
  receipt TEXT PRIMARY KEY,
  request_key TEXT NOT NULL UNIQUE,
  org TEXT NOT NULL,
  contact TEXT NOT NULL,
  channel TEXT NOT NULL,
  industry TEXT NOT NULL,
  team TEXT NOT NULL,
  topic TEXT NOT NULL,
  case_id TEXT NOT NULL,
  window TEXT NOT NULL,
  consent INTEGER NOT NULL CHECK (consent = 1),
  created_at TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
