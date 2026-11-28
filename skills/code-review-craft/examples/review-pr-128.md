# Sample Review: PR #128 — "Add Promo Codes to Checkout"

> Fictional data; PR, files, and decisions do not exist.

## Step 1. Context

PR description: "coupons -10% and -500 RUB on subscription, once per user". Ticket: BILL-88. CI green.

## Step 2. Diff Recon

```
$ node skills/code-review-craft/scripts/diff-risk-scan.mjs . --files \
  src/billing/promo.ts src/billing/charge.ts migrations/2026_11_promo.sql
3 zones: schema(migration), payments, public-contract(/api/checkout response)
Depth: full on zones 1+3, contract on 4
```

## Steps 3–4. Findings

**`src/billing/charge.ts:87` — Required.** Discount is computed in `f64` and truncated via `as i64`. Money must use integers; percentage rounding requires an explicit rule (banker's rounding in `money.ts`).
Suggestion: use `applyDiscount(cents: number, pct: number): number` from the money module.

**`src/billing/promo.ts:41` — Required.** Coupon application lacks an idempotency key: a request retry logs two `promo_applied` events.
Suggestion: add unique constraint `(user_id, promo_id)` in migration and ignore duplicate on conflict.

**`migrations/2026_11_promo.sql:3` — Optional.** `NOT NULL` without `DEFAULT` on 200k rows locks and rewrites the table during peak hours. Move to a maintenance window or use nullable + backfill.

**`src/billing/promo.ts:12` — Nit.** Variable named `tmp` in promo code parsing.

## Step 5. Verdict

`request changes` — blockers: money rounding (Required), promo idempotency (Required). Optional: reschedule migration or split into two steps.

Formatted using [templates/review-comment.md](../templates/review-comment.md); summary uses [templates/review-report.md](../templates/review-report.md).
