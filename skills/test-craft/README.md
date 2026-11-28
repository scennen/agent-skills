# Test Craft: Testing Services, Code, and Design

> This skill answers: on what basis do we believe this works? From test inventory to green CI.

## When to Activate

1. "Test the service/API", "add test coverage", "write e2e for critical paths".
2. "Why aren't tests catching bugs?", "check test quality".
3. "Plan tests before release", "test strategy".
4. Before merging to `main`: CI and test quality gates.

## Focus

Typical failure: code is "green" because there are too few tests or they verify nothing; bugs surface in money, auth, or data. This skill builds a product-specific pyramid, hits risks first, and blocks merging with red or empty CI.

## What's Inside

* `scripts/test-scan.mjs` — zero-dep test quality scan: assertions, `.skip/.only`, sleep waits, snapshots, empty catch, shared mutable state. Flags `--json` and `--strict`.
* `references/01-test-pyramids.md` — pyramid matrix by product type (landing / web-app / backend-api / library).
* `references/02-test-quality.md` — test anti-patterns and what the scanner detects.
* `references/03-risk-matrix.md` — order: money → auth → data; probability × impact.
* `references/04-gates-and-ci.md` — pre-merge gates and CI loop.
* `references/05-regression-testing.md` — regression: regression pack and coverage ratchet.
* `references/06-load-and-performance.md` — load: load/stress/spike/soak profiles, metrics, R2 run safety.
* `references/07-bug-fixing.md` — bug-fix protocol: repro → fix → regression test → verify.
* `references/08-tdd-loop.md` — TDD loop red → green → refactor; characterization tests for legacy.
* `references/09-constraints-contract.md` — `CONSTRAINTS.md` quality contract and bar-weakening watcher (`scripts/plan-watch.mjs`).
* `templates/tdd-task.md` — RED/GREEN/REFACTOR iteration checklist for one task.
* `scripts/load-check.mjs` — zero-dep load probe (RPS, p50/p95/p99) that refuses third-party prod without `--allow-prod`.
* `templates/test-plan.md`, `templates/test-report.md`, `templates/bug-report.md` — artifacts.
* `examples/billing-saas-plan.md` — fictional full plan for a subscription API.

## Role in the Development Cycle

Sits between build (`web-ultimate-builder`, `frontend-craft`, `backend-craft`) and release: it verifies the result and provides gates. Input is `docs/plans/<slug>/PASSPORT.md` from `intent-pipeline` (R2 zones tested first). Next in the chain are `security-audit` and, at release, `release-conductor`.

## Links to the Collection

| Peer | Role |
| :--- | :--- |
| `intent-pipeline` | Passport (scope, R2 zones) and Stage 5 slices. |
| `web-ultimate-builder` | `verify-browser` — browser checks and a11y for frontend. |
| `backend-craft` | Its idempotency/transaction checklist is the mandatory integration test list. |
| `security-audit` | Auth R2 zone is covered by tests before audit. |
| `code-janitor` | Cleans up dead and duplicate tests after stabilization. |

This skill does not replace manual acceptance and does not "prove absence of bugs" — it makes failures visible before production.
