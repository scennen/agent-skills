# 05. Queries, Cursor Pagination, and Anti-N+1

## ⚡ 1. Keyset Cursor Pagination Instead of OFFSET

`OFFSET 50000` forces PostgreSQL to scan and discard 50,000 rows on every page load.
For `operate-app` tables, paginate via the indexed `(created_at, id)` composite cursor:

```sql
SELECT id, title, amount_cents, created_at
FROM transactions
WHERE org_id = :org_id
  AND (created_at, id) < (:cursor_created_at, :cursor_id)
ORDER BY created_at DESC, id DESC
LIMIT 50;
```

Encode `(created_at, id)` as an opaque Base64 cursor token on the server.

---

## 🛑 2. Preventing N+1 Query Storms

Querying inside a loop exhausts the connection pool. Collect IDs first and fetch all related rows in one query:

```typescript
const userIds = orders.map(order => order.userId);
const users = await db.query(
  'SELECT id, name, email FROM users WHERE id = ANY($1)',
  [userIds]
);
const userMap = new Map(users.rows.map(u => [u.id, u]));
```

For GraphQL resolvers or nested fields, use DataLoader to coalesce per-request lookups.

---

## 🗂️ 3. Partial Indexes for Soft Deletes

When a table tracks `deleted_at`, index only active rows with `WHERE deleted_at IS NULL`:

```sql
CREATE INDEX idx_active_documents ON documents (org_id, created_at DESC)
WHERE deleted_at IS NULL;
```
