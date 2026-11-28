# Module 04: Pre-Merge Gates and CI Loop

Gates are commands with exit codes, not promises in chat.

## Minimal CI Loop

1. Build fails → PR is red.
2. Unit + component — on every PR.
3. Integration (DB) — on PR to `main` or nightly if slow.
4. E2E — on PR to `main` (can target preview environment).
5. `node skills/test-craft/scripts/test-scan.mjs . --strict` — quality scan.
6. Artifacts: coverage of changed files (ratchet), logs of failed tests.

## Release Gates (Summary)

| Gate | Condition |
| :--- | :--- |
| CI | Green on merge-commit |
| Coverage ratchet | Changed files not below baseline |
| test-scan | Zero `no-assertions` / `.only` in R2 zones |
| Migrations | Apply and roll back on clean DB |
| Secrets | `security-audit`: no keys in diff |

## Policies

- Quarantine: no longer than 1 release cycle; named owner; ticket required.
- Flaky > 2 times in a week → stop release until fixed (not "rerun and ship").
- Coverage grows only by ratchet; overall percentage is not a goal.
- When CI fails on a PR — run the same command locally first, then discuss.
