# Модуль 02: Шаблоны схем баз данных для SaaS (SaaS Schema Blueprints)

Этот модуль содержит готовые эталонные схемы таблиц PostgreSQL для мульти-тенантных SaaS-сервисов, биллинга и аудита.

---

## 🏢 1. Мульти-тенантность и ролевая модель (Organizations & RBAC)

Каждый пользователь может принадлежать нескольким организациям с разными правами доступа.

```sql
-- Таблица организаций
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Таблица пользователей
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Связь пользователя с организацией и роль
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

-- Включение RLS изоляции
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON memberships
  FOR ALL USING (org_id = current_setting('app.current_org_id')::uuid);
```

---

## 💳 2. Подписки и журнал биллинга (Billing Ledger)

Финансовые операции требуют точного учета валют в минимальных неделимых единицах (копейки, центы).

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
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  currency text NOT NULL DEFAULT 'USD',
  status text NOT NULL CHECK (status IN ('paid', 'open', 'void', 'uncollectible')),
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_invoices_org_date ON invoices (org_id, created_at DESC);
```

---

## 📜 3. Неизменяемый журнал аудита (Immutable Audit Trail)

Таблица аудита запрещает изменения существующих записей для обеспечения требований безопасности.

```sql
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

-- Запрет модификации и удаления истории аудита
REVOKE UPDATE, DELETE ON audit_logs FROM public, authenticated;

CREATE INDEX idx_audit_logs_org_time ON audit_logs (org_id, created_at DESC, id DESC);
```
