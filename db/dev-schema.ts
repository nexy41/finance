// Local-development schema bootstrap.
//
// The deployed Site gets its tables from the `drizzle/` migrations, applied by
// the hosting platform. A local Miniflare D1 database starts empty, so every
// query fails with "no such table". These statements mirror the final state of
// `drizzle/0000_*.sql` + `drizzle/0001_*.sql` and are idempotent, so they can
// run on every dev boot. They are never executed in production.

export const devSchemaStatements = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY NOT NULL,
    email text NOT NULL,
    display_name text NOT NULL,
    role text DEFAULT 'user' NOT NULL,
    created_at text DEFAULT '(datetime(''now''))' NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email)`,
  `CREATE TABLE IF NOT EXISTS claims (
    id text PRIMARY KEY NOT NULL,
    owner_user_id text NOT NULL,
    status text DEFAULT 'draft' NOT NULL,
    merchant text NOT NULL,
    receipt_date text,
    amount_cents integer NOT NULL,
    currency text DEFAULT 'MYR' NOT NULL,
    category text,
    receipt_number text,
    created_at text DEFAULT '(datetime(''now''))' NOT NULL,
    submitted_at text,
    FOREIGN KEY (owner_user_id) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS claim_review_actions (
    id text PRIMARY KEY NOT NULL,
    claim_id text NOT NULL,
    reviewer_user_id text NOT NULL,
    action text NOT NULL,
    reason text,
    previous_status text NOT NULL,
    new_status text NOT NULL,
    created_at text DEFAULT '(datetime(''now''))' NOT NULL,
    FOREIGN KEY (claim_id) REFERENCES claims(id),
    FOREIGN KEY (reviewer_user_id) REFERENCES users(id)
  )`,
  `CREATE TABLE IF NOT EXISTS invoices (
    id text PRIMARY KEY NOT NULL,
    document_type text DEFAULT 'quotation' NOT NULL,
    status text DEFAULT 'draft' NOT NULL,
    final_invoice_number text,
    client_name text NOT NULL,
    client_address text,
    customer_id text,
    training_title text,
    training_duration text,
    unit_cost_cents integer,
    quantity integer,
    currency text DEFAULT 'MYR' NOT NULL,
    subtotal_cents integer NOT NULL,
    discount_cents integer DEFAULT 0 NOT NULL,
    total_cents integer NOT NULL,
    creator_user_id text NOT NULL,
    created_at text DEFAULT '(datetime(''now''))' NOT NULL,
    FOREIGN KEY (creator_user_id) REFERENCES users(id)
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS invoices_final_number_unique ON invoices (final_invoice_number)`,
];
