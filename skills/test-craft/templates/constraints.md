# CONSTRAINTS.md — Project Quality Contract

> Living document in repository root. Changes only with explicit owner "yes"; weakening is caught by `plan-watch.mjs`.

## Thresholds (Fill 3–5 Numbers with Owner)

| Dimension | Threshold | Checked by |
| :--- | :--- | :--- |
| Changed-file coverage | ≥ <80>% | CI coverage gate |
| CLS / LCP (frontend) | = 0 / < 2.5s | budget-check / verify-browser |
| API response p95 | ≤ <500> ms | load-check / k6 |
| Blocking lint/types | 0 | CI |
| Vulnerabilities (HIGH+) | 0 new | dep-audit / npm audit |

## Agent Rules

1. Zero `@ts-ignore` / `eslint-disable` without a "why" note and removal deadline.
2. Tests are never deleted or marked `.only/.skip` on a release branch.
3. Thresholds above change only via PR + owner "yes" in this file.

## Change History

- <date>: contract created; thresholds agreed with <name>.
