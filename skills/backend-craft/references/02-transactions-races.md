# 02. Transactions, Race Conditions, and Optimistic Locking

## ⚖️ 1. Protecting Balances and Inventory

Concurrent updates against the same balance trigger race conditions when row locks are missing.

1. **Row locks via `SELECT ... FOR UPDATE`:**
   * Lock target rows inside a transaction in deterministic ID order.
   * Sorting with `ORDER BY id ASC` prevents multi-row deadlocks.
   ```sql
   BEGIN;
   SELECT balance FROM user_wallets WHERE user_id = $1 FOR UPDATE;
   UPDATE user_wallets SET balance = balance - $2 WHERE user_id = $1 AND balance >= $2;
   COMMIT;
   ```
2. **Database-level constraints (`CHECK`):**
   * Enforce non-negative balances directly inside the schema:
   ```sql
   ALTER TABLE user_wallets ADD CONSTRAINT chk_positive_balance CHECK (balance >= 0);
   ```

---

## 🛡️ 2. Optimistic Concurrency Control

When two users edit the same record, prevent the second save from silently overwriting the first:

1. **Add a `version` column:** Define `version integer NOT NULL DEFAULT 1`.
2. **Check version atomically on update:**
   ```sql
   UPDATE documents
   SET title = :title, content = :content, version = version + 1, updated_at = now()
   WHERE id = :document_id AND version = :client_version;
   ```
3. **Return conflict state:** If `rowCount === 0`, return `409 Conflict` with the latest server record.

---

## ⚡ 3. Frontend Optimistic UI Sync

1. The UI updates local state immediately using a temporary `temp-id`.
2. A background request sends the mutation with `Idempotency-Key` and `version`.
3. If the server rejects the request, roll back the local snapshot and display a Retry button.
