# 03. Mutation Idempotency and Webhook Handling

## 🔄 1. The `Idempotency-Key` Header

Network retries and double clicks cause duplicate charges without idempotency enforcement.

1. **Mandatory header:** Require `Idempotency-Key` on every `POST`, `PATCH`, and `DELETE` mutation.
2. **Atomic key claim:** Insert the key as `PROCESSING` inside a transaction using `ON CONFLICT DO NOTHING`.
3. **Duplicate requests:** If status is `PROCESSING`, return `409 Conflict`. If status is `COMPLETED`, return the stored response.

```sql
CREATE TABLE idempotency_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  key text NOT NULL,
  request_hash text NOT NULL,
  status text NOT NULL CHECK (status IN ('PROCESSING', 'COMPLETED', 'FAILED')),
  response_code integer,
  response_body jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);

CREATE UNIQUE INDEX idx_idempotency_org_key ON idempotency_keys (org_id, key);
CREATE INDEX idx_idempotency_expires ON idempotency_keys (expires_at);
```

---

## 🔐 2. Idempotent Webhook Processing

1. Verify webhook HMAC signatures with `crypto.timingSafeEqual` within a strict five-minute timestamp window.
2. Record `event_id` inside the exact same transaction as the balance or subscription update:

```sql
CREATE TABLE processed_events (
  event_id TEXT PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

```javascript
const { rowCount } = await tx.query(
  'INSERT INTO processed_events(event_id) VALUES($1) ON CONFLICT DO NOTHING',
  [event.id]
);
if (rowCount === 0) return res.sendStatus(200);
await applyPayment(tx, event);
```
