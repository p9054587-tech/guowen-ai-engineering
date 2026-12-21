CREATE TABLE ai_assessments (
  intake_id TEXT PRIMARY KEY,
  profile TEXT NOT NULL,
  segment TEXT NOT NULL,
  size_band TEXT NOT NULL,
  current_systems TEXT NOT NULL,
  priorities TEXT NOT NULL,
  origin TEXT NOT NULL,
  module TEXT NOT NULL,
  budget_min_rmb INTEGER NOT NULL,
  budget_max_rmb INTEGER NOT NULL,
  weeks_min INTEGER NOT NULL,
  weeks_max INTEGER NOT NULL,
  engineer_roles TEXT NOT NULL,
  vendor_brief TEXT NOT NULL,
  receipt TEXT UNIQUE REFERENCES consultations(receipt),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
