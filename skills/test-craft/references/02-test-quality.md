# Module 02: Quality of the Tests Themselves

What `scripts/test-scan.mjs` detects, and what to do with findings. The scanner modifies nothing.

## Rules and Response

| Rule | Meaning | What to do |
| :--- | :--- | :--- |
| `no-assertions` | Test would pass on any error | Add a contract assertion or delete the test |
| `assert-per-test<1` | Fewer assertions than tests | Check every test; at least one meaningful assertion |
| `skip-or-only` | Silently disabled (`.skip`) or focused (`.only`) test | Fix or quarantine with reason and owner; `.only` blocks merge |
| `sleep-wait` | `sleep(2000)`/`setTimeout(..., 2000)` instead of a condition | Replace with condition wait (`waitFor`, web lock, fake timers) |
| `snapshot-usage` | `toMatchSnapshot` | Understand what is locked; snapshot locks a decision, not a code copy |
| `empty-catch` | `catch {}` swallows failure | Handle it or let it fail |
| `shared-mutable-state` | `let x = []` outside a test | Setup in `beforeEach`; tests stay independent |

## Heuristics Not Automated (Check by Eye)

- Happy-path only: zero negative scenarios (error, empty data, permission denied).
- Test depends on run order or real clock/randomness without a fixed seed.
- Mock repeats implementation (mock calls the same functions it tests).
- Overly broad `toBeTruthy()` assertion on a complex object.
- Tests with the same name in different files — copy, not verification.

## Test System Health Metrics

- Green CI within 10 minutes per PR (otherwise the team will bypass it).
- Quarantine share ≤ 1–2% of tests, each with a deadline.
- Coverage does not drop on changed files (ratchet), not "overall percentage at any cost".
- Periodic integration suite run on a clean DB.
