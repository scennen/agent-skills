# Module 09: Quality Contract (CONSTRAINTS.md) and Bar-Weakening Watcher

Gates catch red; **plan-watch catches quiet weakening**: a "temporary" `@ts-ignore`, coverage threshold lowered from 80 to 70, a deleted "old" test. Quality erodes not in one day, but over months of "temporary" decisions.

## Contract (CONSTRAINTS.md in Project Root)

Template: `templates/constraints.md`. The contract answers three questions:
1. Which 3–5 dimensions are critical for the project (changed-file coverage, p95, CLS, blocking lint, vulnerabilities).
2. Which tool measures each (CI gate, budget-check, load-check, dep-audit).
3. Who changes thresholds and how (PR only + owner's written "yes" in this file).

Created once with the owner (3–5 numbers, not 30); outlives sessions; enforced by CI and `plan-watch.mjs`.

## Bar Watcher (`scripts/plan-watch.mjs`)

Reads diff (`git diff HEAD`, `--staged`, or `--against <rev>`) and fails if it finds:

| ID | What it catches |
| :--- | :--- |
| SUPPRESS | Added `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error`, `eslint-disable`, `# type: ignore`, `nolint`, `NOSONAR` |
| TEST-WEAKEN | Added `.only(` / `.skip(` / `.todo(` in test files |
| BAR-LOWERED | Lowered number in lines with `threshold|coverage|budget|min|max` vs the old diff line |
| TEST-DELETED | Deleted test file (`*.test.*`, `__tests__`, `spec`) |
| ASSERT-STRIPPED | More assertions (`expect`/`assert`) deleted than added in a test file |

Exit codes: 0 — bar intact; 1 — findings (printed with file and details); 2 — usage error; 3 — not a git repository. `--json` for machine output, `--selftest` — 5 signals on built-in diff without git.

```bash
node skills/test-craft/scripts/plan-watch.mjs .            # before commit
node skills/test-craft/scripts/plan-watch.mjs . --staged   # on staged in hook
```

## What plan-watch Does NOT Do

It does not compute coverage, run tests, or judge suppression intent. Legitimate suppressions exist and require owner approval in PR, not silent addition. It is a bar-change detector, not an auditor.

## Anti-Patterns

- "Temporary for this release" — temporary stays: every suppression gets a removal deadline in an adjacent comment.
- Contract with 30 thresholds — the owner will not sign 30 numbers; keep 3–5.
- Threshold without a tool — a number nobody measures decays on its own.
