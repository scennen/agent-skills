# Module 01: Risk Zones — Review Order

Review is limited by attention, not author time. Zone order follows the cost of failure.

## Zone 1. Schema and Migrations (`migrations/`, `*.sql`, prisma/drizzle schemas)

Check: DDL reversibility; `NOT NULL` on live tables without default; renames vs expand-contract; RLS/policies; lock duration (no `ALTER TABLE` rewrite during peak hours).

## Zone 2. Auth and Permissions (`auth`, `session`, `jwt`, `oauth`, `permission`, `middleware/auth*`)

Check: verification on every server entry, not just UI; role escalation via parameter. Check IDOR (object by id without owner check), token leaks in logs, and token scopes.

## Zone 3. Payments and Money (`billing`, `payment`, `stripe`, `invoice`)

Check: mutation idempotency; money in integers (cents), not floats; double charges on retry. Check webhook signatures, replay protection, and server-side amount verification.

## Zone 4. Public Contracts (API response, events, external DB schema)

Check: backward compatibility (fields do not disappear or change type); schema versioning. Check RFC 7807 errors, cursor pagination, and contract consumers.

## Zone 5. Concurrency and State

Check: read-modify-write races; double submits; `SELECT FOR UPDATE` where needed; cache vs invalidation; timeouts and cancellations.

## Zone 6. Error Handling

Check: swallowed exceptions; unhandled promise rejections; partial success (partially applied operation without compensation); retries without deduplication.

## Zone 7. Everything Else

Readability, naming, duplicates — Optional/Nit; group into one batched comment, not scattered nits.

## Quick Classification Table

| Diff Signal | Zone | Depth |
| :--- | :--- | :--- |
| `ALTER TABLE`, new migration | 1 | Every change |
| `jwt`, `session`, `role`, `authorize` | 2 | Every permission check |
| `stripe`, `amount`, `charge` | 3 | Idempotency and webhooks |
| API response / event schema change | 4 | Backward compatibility |
| `Promise.all`, `mutex`, `lock` | 5 | State invariants |
| `catch`, `.catch(`, `try {` | 6 | Handling completeness |
