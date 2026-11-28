# 03. Safe Deletion Protocol

Module goal: delete aggressively but reversibly. This module answers: **who has the right to say "yes" before deletion?**

---

## 🧭 Risk Levels

### R0 — Delete Autonomously

The candidate has no observable behavior outside the codebase.

* Private functions, variables, and types with zero references.
* Unreachable branches (after early `return`, after `process.exit`).
* Dead imports and unused variables.
* Orphan files with no incoming imports and not entry points.
* Unused dev dependencies not referenced in scripts or configs.
* Commented-out code blocks and copy folders like `old/final/v2`.

Gate: quick self-check that tests are green before and after. No confirmation required.

### R1 — Delete with Notice

Behavior is observable inside the repository; external consumers are unlikely.

* Exports without internal references (risk of external package consumers).
* Unused internal routes and endpoints.
* Components not rendered anywhere in the application.
* Deprecated legacy code whose removal is a planned milestone.
* Dependencies used only in scripts that are also being removed.

Gate: commit deletion separately with `R1` in the commit body. The owner report lists what was deleted and how to revert (`git revert`).

### R2 — Only After Explicit Confirmation

A deletion mistake hits the external world or data.

* Public APIs, webhooks, published packages, and their exports.
* Database migrations, columns, indexes, and RLS policies.
* Environment variables, secrets, and configuration keys.
* Serialization formats and backward compatibility for reading data.
* Licensed and uploaded assets (see `asset-pipeline`).
* Anything related to payments, authentication, and authorization.

Gate: the agent **stops** and asks using this template:

> "Found an R2 candidate: `<item>`. Evidence of deadness: `<links/logs>`. Cost of mistake: `<what breaks>`. Rollback plan: `<git revert / backup restore>`. Do you confirm deletion?"

Deletion is forbidden without an explicit "yes".

---

## 🛡️ Safe Pass Order

1. **Save point.** Branch `cleanup/<date>` or tag `before-janitor-<date>`.
2. **Green tree.** Build and tests pass before the first deletion.
3. **Metrics before.** Record files, lines, dependencies, and build duration in the report.
4. **Category order.** Files → exports → dependencies → duplication → simplification.
5. **Commit per step.** Message format: `chore(cleanup): remove orphan files (R0)`.
6. **Verify after each commit.** Run tests; if they fail, `git revert HEAD`, investigate, retry.
7. **Metrics after and report.** Format: `templates/cleanup-report.md`.

---

## 🚨 Red Flags: Stop and Ask

* A file has comments like `temporary`, `for future`, `might need` — not proof of need, just a missing decision. Stop and clarify owner intent; do not delete silently.
* Tests fail before deletion — cancel cleanup and fix the tree.
* An external contributor edited this file last and left the team.
* The only mention of a symbol is in docs or changelog without a code link.
* A file appears only as a string in a build bundle without source.

---

## ↩️ Rollback

* Single R0/R1 commit: `git revert <sha>` is enough.
* Series of R0 commits: `git revert <first>..<last>` in reverse order.
* Approved R2 deletion: roll back using the pre-written plan (down migration restore, key rotation, route re-enable).
* Database: roll back schema deletions only via down migrations, never by editing migration history.

---

## ✅ Pass Safety Criteria

1. Zero R2 deletions without recorded approval in the report.
2. Tree is green after every commit.
3. Diff contains no drive-by formatting or out-of-scope refactoring.
4. Report states before/after metrics and rollback method for every step.
5. No "temporary" file copies in history: deleted means deleted.
