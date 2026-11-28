# Module 05: Regression Testing

Regression is re-checking what should not have broken, but inevitably will.

## Regression Layers

1. **Unit/component regression** — every PR (cheap, broad).
2. **Regression pack** — 10–30 critical scenarios (money, auth, data). Runs on every release/merge to main: build → migrations → scenarios → smoke.
3. **Coverage ratchet** — coverage of changed files does not drop (CI); overall percentage is not the goal.
4. **Golden artifacts** — reference outputs (API responses, contract snapshots), diff = signal.

## How to Build a Regression Pack

1. List critical user paths (not "everything", but "release broke").
2. One end-to-end test per path; CI runs it before every merge.
3. Every prod bug likely to repeat becomes a test in the pack.

## When Full Regression vs Selective

- Change in hot path (money/auth/schema) → full pack.
- Cosmetics → fast loop + visual check.
- Schema migration → migration tests + RLS + backup restore.

## Anti-Patterns

- "Full regression" of 3,000 tests that nobody runs.
- Regression pack without an owner or review date.
- Tests that are always green (verify: break code locally — they must fail).
