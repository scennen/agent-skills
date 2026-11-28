# Code Review Craft: Review as a Quality Gate

> This skill runs team code review as a pre-merge gate: risk zones first, Critical/Required/Optional/Nit scale, approve / request changes verdicts, and `file:line` comments. Review decides "accept or reject"; it does not rewrite code or duplicate the linter.

## Skill Focus

Common failure: "LGTM" after a quick glance, shipping a regression with a green checkmark. This skill orders review by cost of failure: schema and migrations, auth, payments, public contracts, concurrency, error handling — then everything else.

## When to Activate

1. PR before merging into main or an R2 zone (deploy, auth, money, schema).
2. Pre-release review of changes from multiple authors.
3. Express mode "what is wrong with this diff": zones 1–4 and Required+ findings only.
4. Team calibration: what counts as Critical in our context.

## What Is Inside

* `scripts/diff-risk-scan.mjs` — zero-dep diff classifier by risk zone (`--files`, `--base`, `--json`, `--selftest`).
* `references/01-priority-zones.md` — seven review zones and a quick classification table.
* `references/02-severity-and-verdict.md` — Critical/Required/Optional/Nit, three verdicts, review Definition of Done.
* `references/03-conduct-and-comments.md` — tone, questions over assertions, batching nits, SLA.
* `references/04-checklists.md` — checklists for data, auth, payments, concurrency, contracts.
* `templates/review-comment.md`, `templates/review-report.md` — comment and final report templates.
* `examples/review-pr-128.md` — sample review session for promo codes.

## Role in the Development Cycle

Sits between build and release: after `test-craft` (green CI) and before `security-audit` (pre-release) and `release-conductor`. Does not replace them.

## Boundaries

Does not write code for the author, fix CI, or evaluate visual design (`verify-browser`). Leaves style to the linter.
