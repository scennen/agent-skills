# 01. Data Modeling, Migrations, and SaaS Schemas

## 🏛️ Data Modeling Laws

1. **Reversible migrations:**
   * Include a rollback path (`down` or `DROP`) in every migration.
   * Roll out breaking production schema changes in two stages (Expand and Contract).
2. **Foreign key indexes:**
   * Create an index on every child foreign key referencing `parent_table(id)`.
   * Unindexed FKs cause full table scans on `JOIN` and lock child tables during parent `DELETE`.
3. **No `FLOAT` or `REAL` for money:**
   * Store monetary values in `NUMERIC(15, 2)` or `BIGINT` minor units (cents/kopecks).
4. **Row Level Security (RLS) by default:**
   * Enable `ENABLE ROW LEVEL SECURITY` on every table in the `public` schema.

---

## 🏢 1. Multi-Tenancy and Roles (Organizations & RBAC)

```sql
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_org_user UNIQUE (org_id, user_id)
);

CREATE INDEX idx_memberships_user ON memberships (user_id);
CREATE INDEX idx_memberships_org ON memberships (org_id);

ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON memberships
  FOR ALL
  USING (org_id = current_setting('app.current_org_id')::uuid)
  WITH CHECK (org_id = current_setting('app.current_org_id')::uuid);
```

---

## 💳 2. Subscriptions, Invoices, and Audit Logs

```sql
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  stripe_subscription_id text UNIQUE,
  plan_key text NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'past_due', 'canceled', 'trialing')),
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  cancel_at_period_end boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  stripe_invoice_id text UNIQUE,
  amount_cents bigint NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'RUB',
  status text NOT NULL CHECK (status IN ('paid', 'open', 'void', 'uncollectible')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscriptions_org ON subscriptions (org_id);
CREATE INDEX idx_invoices_org_date ON invoices (org_id, created_at DESC, id DESC);

ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE TABLE audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  diff jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
REVOKE UPDATE, DELETE ON audit_logs FROM public, authenticated;
CREATE INDEX idx_audit_logs_org_time ON audit_logs (org_id, created_at DESC, id DESC);
```

---

## 🔄 3. Zero-Downtime Migrations (Expand → Backfill → Contract)

Never rename or drop live columns inside a single migration:

1. **Expand:** Add the new nullable column and start dual-writing both columns. Build new indexes with `CONCURRENTLY` outside a transaction.
2. **Backfill:** Copy historical rows in small throttled batches to avoid locking live traffic.
3. **Contract:** Switch reads to the new column. Drop the old column only after telemetry confirms zero active references.
