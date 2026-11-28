# Module 03: Risk Matrix — What to Test First

Work order is dictated by impact, not convenience. Input is R2 zones from `PASSPORT.md` (`intent-pipeline` Stage 0).

## Priority (Top to Bottom)

1. **Money**: payments, subscriptions, refunds, webhooks. Tests: success/decline/duplicate/retry with same key, amount math, partial payment.
2. **Auth and permissions**: login, sessions, roles, foreign data. Tests: access to foreign resource denied, expired token, role change without re-login.
3. **Data and DB schema**: up/down migrations on a live copy, uniqueness constraints, foreign keys, backup restore.
4. **Core business path**: why the product exists (one happy path + one failure path).
5. **Environment boundaries**: empty API response, network failure, timeout, invalid JSON, rate limits.

## Probability × Impact

| | Low impact | High impact |
| :--- | :--- | :--- |
| **High probability** | Cheap unit/component test | Top priority: integration + e2e |
| **Low probability** | Skip or smoke | Contract/migration test |

## Decision Rules

- An R2 zone without a single test = blocking finding at `intent-pipeline` Stage 5 gate.
- "It's covered because it logs errors" is not a strategy; catch it before production.
- First one end-to-end test across the full chain (DB→API→response), then deepen into layers.
