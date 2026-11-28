---
name: backend-craft
version: 1.1.0
description: >-
  Architects reliable backend APIs and PostgreSQL data schemas. Enforces
  Idempotency-Key mutations, keyset cursor pagination, SELECT ... FOR UPDATE
  transaction locks, RFC 7807 problem+json errors mapped to UI states,
  optimistic version locking, and batch N+1 prevention. Ships curated SaaS,
  billing, and audit schemas. Trigger when designing APIs, writing SQL
  migrations, fixing race conditions, or tuning slow queries.
---

# Backend Craft: Data Architecture, Reliable APIs, and Transactions

This skill answers one core question: **Does the backend enforce data consistency, race safety, and predictable contracts?**

---

## 🏛️ Seven Non-Negotiable Backend Laws

1. **Idempotent Mutations:**
   * Require an `Idempotency-Key` header on all mutating endpoints (`POST`, `PATCH`, `DELETE`).
   * Return the cached result on duplicate keys without double-charging or duplicating rows.
2. **Keyset Cursor Pagination:**
   * Paginate lists and dense `operate-app` tables using composite `(created_at, id)` cursors.
   * Ban `OFFSET` queries on collections exceeding 100 rows.
3. **Transactional Isolation:**
   * Wrap all balance and stock updates inside transactions using `SELECT ... FOR UPDATE`.
   * Prevent concurrent requests from racing into negative balances.
4. **RFC 7807 Error Contract:**
   * Return every API error as `application/problem+json`.
   * Map server status codes directly to the six client UI states.
5. **Optimistic Concurrency Control:**
   * Add an integer `version` column to all editable records.
   * Return `409 Conflict` with fresh state when concurrent edits collide.
6. **Zero N+1 Queries:**
   * Never execute database queries inside collection loops.
   * Load related rows via batch queries or DataLoader.
7. **Contract-First and Untrusted Integration Validation:**
   * Define API schemas and error codes before writing handlers without leaking DB internals (Hyrum's Law).
   * Validate third-party webhook and API payloads with Zod as strictly as browser input.

---

## 🚫 Backend Anti-Manifest

1. ❌ Deep pagination via `OFFSET` (`OFFSET 50000 LIMIT 50`).
   * **Instead:** Use keyset cursor pagination: `WHERE (created_at, id) < (:time, :id)`.
   * **Why:** `OFFSET` scans and discards prior rows, degrading latency from 2ms to 2000ms.
2. ❌ Public PostgreSQL or Supabase tables without Row Level Security.
   * **Instead:** Run `ALTER TABLE tbl ENABLE ROW LEVEL SECURITY` and attach tenant policies.
   * **Why:** Unprotected public tables expose rows directly to any API client.
3. ❌ Updating financial balances outside isolated transactions.
   * **Instead:** Lock rows with `SELECT ... FOR UPDATE` and enforce `CHECK (balance >= 0)`.
   * **Why:** Rapid double clicks trigger race conditions that double-spend balances below zero.
4. ❌ Querying records solely by public ID (`findUnique({ where: { id } })`).
   * **Instead:** Scope every lookup by tenant or owner: `findFirst({ where: { id, userId: session.userId } })`.
   * **Why:** IDOR flaws allow any signed-in user to read or mutate another user's records.
5. ❌ Payment or debit mutations without an idempotency key.
   * **Instead:** Track every `Idempotency-Key` inside `processed_events` or `idempotency_keys`.
   * **Why:** Mobile network timeouts trigger retries that charge the customer twice.
6. ❌ Executing database queries inside loops (`for (const item of items) await db...`).
   * **Instead:** Batch lookups with `WHERE id = ANY(:ids)` or DataLoader.
   * **Why:** N+1 query bursts exhaust connection pools and stall servers.
7. ❌ Trusting product prices sent in client payloads (`req.body.price`).
   * **Instead:** Compute order totals exclusively on the server from database catalog prices.
   * **Why:** Attackers intercept requests and swap expensive prices for 1 cent.
8. ❌ Storing currency amounts in `FLOAT` or `REAL` columns.
   * **Instead:** Store money in `NUMERIC(15, 2)` or integer `BIGINT` minor units (cents/kopecks).
   * **Why:** Floating-point rounding errors silently corrupt ledger balances over time.

---

## 🧭 Knowledge Base Navigator (references/)

* [01-data-model.md](references/01-data-model.md) — Data modeling, FK indexes, reversible migrations, RLS, and SaaS schemas.
* [02-transactions-races.md](references/02-transactions-races.md) — Balance protection, `SELECT ... FOR UPDATE`, `CHECK` constraints, and optimistic `version` locks.
* [03-idempotency.md](references/03-idempotency.md) — Mutation idempotency, `idempotency_keys` and `processed_events` tables, and webhooks.
* [04-authz-idor.md](references/04-authz-idor.md) — IDOR prevention, multi-tenant isolation, and server-side authorization checks.
* [05-queries.md](references/05-queries.md) — Keyset cursor pagination, anti-N+1 batching, and partial indexes.
* [06-jobs-timeouts.md](references/06-jobs-timeouts.md) — Background workers, `FOR UPDATE SKIP LOCKED`, and Transactional Outbox.
* [07-error-contracts-and-rfc7807.md](references/07-error-contracts-and-rfc7807.md) — RFC 7807 error contracts and six-state UI mapping.

---

## 🔍 Data Catalogs, Scripts, and Templates

* [data/backend-antipatterns.csv](data/backend-antipatterns.csv) — Registry of 12 backend anti-patterns with detection rules and stacks.
* [data/backend-patterns.csv](data/backend-patterns.csv) — Curated production backend architecture patterns.
* [data/schema-archetypes.csv](data/schema-archetypes.csv) — Reference PostgreSQL schemas with indexes and RLS policies.
* [scripts/backend-check.mjs](scripts/backend-check.mjs) — Static analyzer for SQL migrations and API route handlers.
* [scripts/search.mjs](scripts/search.mjs) — Catalog CLI search (`--domain backend|antipatterns|schema`, `--schema`).
* [scripts/db-audit.sql](scripts/db-audit.sql) — Pre-release PostgreSQL audit for missing RLS and unindexed FKs.
* [templates/price-tampering.test.ts](templates/price-tampering.test.ts) — Integration test blocking client-side price tampering.
* [templates/order-payment-flow.ts](templates/order-payment-flow.ts) — Reference order flow with `Idempotency-Key` and `FOR UPDATE` locking.
* [templates/presigned-file-upload.ts](templates/presigned-file-upload.ts) — Direct S3/R2 upload helper with Magic Bytes validation.
* [templates/transactional-outbox.ts](templates/transactional-outbox.ts) — Reliable event dispatcher using Transactional Outbox.

---

## 🤝 Cross-Skill Collaboration

* `operate-app` — Defines cursor pagination, URL filter state, and six-state screen requirements.
* `frontend-craft` — Implements Optimistic UI rollbacks and verifies client summary math.
* `security-audit` — Audits RLS coverage, Zod input schemas, and IDOR defenses.
* `intent-pipeline` — Coordinates data architecture design at Stage 4 (Specification).
