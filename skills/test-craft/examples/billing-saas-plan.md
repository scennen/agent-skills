# Example: Subscription API Test Plan (`billing-saas`)

> Fictional example. Facts, names, and numbers are for illustration and do not refer to real products.

## Passport (Fictional)

- Scope: `application` · Identity: `backend-api` (Express + PostgreSQL + Stripe)
- R2 zones: payments (Stripe), DB schema (migrations), authentication
- Mode: `brownfield`

## Risk Matrix

| # | Risk | Layer | File(s) | Criterion |
| :--- | :--- | :--- | :--- | :--- |
| R-01 | Duplicate `invoice.paid` webhook creates two orders | integration | tests/integration/webhooks.test.ts | repeat with same `stripe_event_id` → exactly one order |
| R-02 | Partial refund does not reconcile in ledger | unit + integration | tests/ledger/* | sum of debits == ledger sum |
| R-03 | Migration 012 fails to roll back | migrations | supabase/migrations | `down` on prod copy with zero data loss |
| R-04 | Foreign `account_id` in request body returns foreign data | e2e-ish API | tests/integration/authz.test.ts | 403 on foreign resource |

## Pyramid

- Unit: plan pricing, proration (~40 tests, cheap).
- Integration: Stripe webhooks (signed test events), ledger, RLS.
- E2E: "select plan → pay with test card → active subscription in UI" — 1 path.
- Smoke: health endpoint and pricing page.

## Quarantine

| Test | Owner | Deadline | Reason |
| :--- | :--- | :--- | :--- |
| `webhooks.retry.test.ts::replays in order` | backend-core | 2026-11-24 | flaky due to real clock; migrating to fake timers |

## Gates

- [x] Green CI · [x] coverage does not drop on changed files · [x] test-scan clean on payments · [ ] migration 012 rollback verified

## Open Questions

- [ ] Replay webhooks via Stripe retries in CI (rate limit) or store signed event fixtures — owner decision.
