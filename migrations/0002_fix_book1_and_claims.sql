UPDATE products SET title='The Number Lies', slug='the-number-lies',
  r2_key='paid/LEDGER-Book1_The-Number-Lies.pdf' WHERE id='issue-01-digital';

CREATE TABLE IF NOT EXISTS print_claims (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  lulu_order TEXT NOT NULL UNIQUE,
  product_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX IF NOT EXISTS idx_print_claims_status ON print_claims(status);
