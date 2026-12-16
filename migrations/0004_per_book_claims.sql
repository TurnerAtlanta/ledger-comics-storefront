CREATE TABLE print_claims_new (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  lulu_order TEXT NOT NULL,
  book_slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  gumroad_code TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (lulu_order, book_slug)
);

INSERT INTO print_claims_new (id, email, lulu_order, book_slug, status, gumroad_code, created_at)
  SELECT id, email, lulu_order, 'the-number-lies', status, gumroad_code, created_at FROM print_claims;

DROP TABLE print_claims;
ALTER TABLE print_claims_new RENAME TO print_claims;
CREATE INDEX idx_print_claims_status ON print_claims(status);
