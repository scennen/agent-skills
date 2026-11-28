---
name: code-janitor
version: 1.1.0
description: >-
  Periodic codebase cleanup skill. Finds and safely removes unused code: orphan files, unused exports, components, routes, dependencies, and redundant queries. Simplifies complex implementations, collapses duplication, and reduces nesting. Each pass follows risk levels from autonomous deletion to owner confirmation. Activates on tasks: clean up codebase, remove unused code, simplify complex logic, reduce tech debt, find orphan files, clean dependencies.
---

# Code Janitor: Periodic Codebase Cleanup

This skill answers: **What in this code creates no value and can be safely deleted or simplified?** It does not design new features or make architectural decisions for the owner. It makes a working codebase smaller, simpler, and more honest. It removes dead code, collapses repetition, and rewrites complex logic into simple code.

**Skill law:** aggressive intent + safe execution. Deleting a lot is fine. Deleting recklessly is not.

---

## 🏛️ 6 Laws of Cleanup

1. **Law of Justified Deletion.** Every deletion relies on verifiable facts: no incoming references, closed import graph, no recent `git log` edits, green build and tests.
2. **Law of Green Start.** Start cleanup only on a green tree: run build and tests first, then delete. A red build masks cleanup regressions.
3. **Law of Risk Levels.** Classify candidates before deletion: delete R0 autonomously, R1 with notice, and R2 only with explicit owner confirmation.
4. **Law of Atomic Commits.** One logical cleanup step equals one commit. Rolling back one step must not roll back others.
5. **Law of Measurability.** Every pass records before/after metrics: files, lines, dependencies, build time. Without numbers, cleanup is guesswork.
6. **Law of Simplicity.** Deleting beats commenting out. Simple solutions beat clever ones. The goal is a codebase cheaper to maintain, not rewrite.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ Deleting based on filename match alone.
   * **Instead:** Build the import graph and check `git log --follow`.
   * **Why:** Matching filenames do not prove code is unused.
2. ❌ Mass deletion in one commit across a hundred files.
   * **Instead:** Use atomic commits by category: dead files first, then duplication, then complexity.
   * **Why:** One large commit cannot be partially rolled back on regression.
3. ❌ Autonomously deleting public APIs, migrations, or env keys.
   * **Instead:** Open an R2 gate: request confirmation with risk assessment and rollback plan.
   * **Why:** Internal repo references do not show external consumers.
4. ❌ Commented-out code "just in case" and `_old`/`_archive` folders.
   * **Instead:** Delete it. Git stores history.
   * **Why:** Dead code in comments and copies branches out and confuses agents and humans.
5. ❌ Simplifying without running tests and build.
   * **Instead:** Run `verify` before and after each step; keep the tree green at the end.
   * **Why:** Otherwise cleanup becomes a source of hidden regressions.
6. ❌ Rewriting working code "because I would write it differently."
   * **Instead:** Touch only what adds no value: dead, duplicated, or overly complex code.
   * **Why:** Rewriting for style burns review budget without reducing tech debt.

---

## 🧭 Skill Navigator

| Task | Material |
| :--- | :--- |
| Find dead code: files, exports, components, routes, dependencies, CSS | [01-dead-code-playbook.md](references/01-dead-code-playbook.md) |
| Simplify complex implementation: moves and application order | [02-simplification-moves.md](references/02-simplification-moves.md) |
| Delete safely: risk levels, confirmation gates, rollback | [03-safe-deletion-protocol.md](references/03-safe-deletion-protocol.md) |
| Find duplication, redundant queries, and uncached API calls | [04-redundancy-sweeper.md](references/04-redundancy-sweeper.md) |
| Avoid writing code: YAGNI gate before the first line | [05-yagni-gate.md](references/05-yagni-gate.md) · [templates/yagni-check.md](templates/yagni-check.md) |
| Auto-scan candidates: orphan files, unused exports, unused dependencies | [scripts/dead-scan.mjs](scripts/dead-scan.mjs) |
| Cleanup pass report format | [templates/cleanup-report.md](templates/cleanup-report.md) |

---

## ⚡ Cleanup Protocol (7 Steps)

```bash
# Step 0: verify the tree builds and tests are green
npm run build && npm test

# Step 2: auto-scan candidates (advisory, deletes nothing)
node skills/code-janitor/scripts/dead-scan.mjs .
node skills/code-janitor/scripts/dead-scan.mjs . --json > janitor-report.json
```

1. **Scope the pass.** Fix the target area: entire repo, package, or directory. Full-repo cleanup requires an explicit task.
2. **Build inventory.** Run `dead-scan.mjs`, add manual audit from `01-dead-code-playbook.md`. Assign each candidate risk level R0/R1/R2.
3. **Create a plan.** For each candidate: why unused, impact estimate, risks, deletion plan. Use `templates/cleanup-report.md`.
4. **Pass confirmation gates.** R0 — delete. R1 — delete with notice in report. R2 — stop and ask the owner explicitly.
5. **Execute atomically.** Order: dead files → unused exports/dependencies → duplication → simplification. One commit per step.
6. **Simplify complex code.** Apply moves from `02-simplification-moves.md` only to remaining code.
7. **Verify and report.** Run build, tests, `budget-check`, and diff review. Fill the before/after report with metrics.

---

## 🤝 Integration with Other Skills

* `intent-pipeline` — frames cleanup as a ticket slice in `TICKETS.md` so work passes through `gate.mjs`.
* `security-audit` — runs after major deletion: cleanup must not remove protections or hide vulnerabilities.
* `backend-craft` — R2 zone: never touch migrations, DB schema, or RLS without explicit confirmation.
* `frontend-craft` / `operate-app` — Craft Floor and 4 UI states remain intact; simplification never strips loading or error states.
* `skill-forge` — run `validate.mjs` after renames and deletions to catch broken links automatically.
* `web-ultimate-builder` — `budget-check.mjs` verifies that example edits do not break the engineering budget.

---

## 🚦 Completion Criteria

Submit a cleanup pass only after self-checking:

1. Are build and tests green before and after cleanup?
2. Is every candidate classified by R-level, with R2 approved?
3. Is the diff split into atomic commits without drive-by formatting?
4. Is the report complete: what was deleted, why, risks, before/after metrics?
5. Are there zero commented-out blocks "just in case" in the diff?
6. Did the collection validator check links, routes, and manifests after renames?

> **Passport first.** If `docs/plans/<slug>/PASSPORT.md` lists R2 zones or a "dirty tree" warning, defer the pass until the owner explicitly confirms.
