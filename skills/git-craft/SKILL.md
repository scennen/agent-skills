---
name: git-craft
version: 1.0.0
description: >-
  Team git discipline: conventional commits (type/scope/!/footer), short-lived
  branches and merge discipline, PR hygiene (atomicity, size, motivation in
  description), safe revert and recovery (revert vs reset, reflog), hooks as
  quality gates, and pre-release history hygiene (scripts/pr-size.mjs).
  Activates for tasks: "format a commit", "set up conventional commits",
  "clean up history before release", "how to revert", "create a PR template".
---

# Git Craft: History as an Engineering Decision Artifact

This skill answers one question: **what does the repository history tell future engineers?** History is not a byproduct. It is a document that explains "why", enables safe rollbacks, and feeds CHANGELOG and bisect.

**Law of the skill:** An atomic commit equals one decision plus its reason. Everything else is noise.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ Commits like "wip", "fix", or "more edits".
   * **Instead:** Use `type(scope): what and why` (conventional commits, module 01).
2. ❌ Mixing multiple decisions in one commit.
   * **Instead:** Keep one commit for one reason. Split changes with `git add -p`.
3. ❌ Force-pushing to a shared branch.
   * **Instead:** Use `force-with-lease` only on your own branch before merge. Fix shared branches with revert.
4. ❌ Merging with red CI or an empty PR description.
   * **Instead:** Keep PRs small (<= ~400 added lines). Explain what changed, why, and how to test.
5. ❌ "We can revert later" without a plan.
   * **Instead:** Rehearse reverts before release. Use reflog and revert rules from module 03.

---

## 🧭 Protocol (5 Steps)

1. **Before committing:** Run `git status` and read the full diff. Do not touch unrelated files.
2. **Commit:** Use conventional commits. Put "why" in the body, not "what" (the diff shows what).
3. **PR:** Check size (`node skills/git-craft/scripts/pr-size.mjs . --base origin/main`). Fill `templates/pull-request.md` and link the ticket.
4. **Merge:** Follow team policy (merge commit, squash, or rebase). Protect `main` with required checks.
5. **If rollback is needed:** Run `git revert <sha>`. On conflict, revert only the broken commit.

## 📐 Sizes and Metrics

| Metric | Target |
| :--- | :--- |
| Added lines in PR | <= ~400 (ask to split if larger) |
| Branch lifetime | <= 2–3 days (otherwise rebase or merge main daily) |
| Commits in PR | 1 (squash) or a clean series |
| Revert commit rate | < 5% (higher means process issues) |

## 🤝 Related Skills

`release-conductor` — release gates and production rollback; `code-review-craft` — what to review in PRs; `doc-sync` — CHANGELOG from history; `test-craft` — green CI before merge.

## References

* [references/01-commits.md](references/01-commits.md) — conventional commits: types, scope, breaking changes, footers, and examples.
* [references/02-branches-and-pr.md](references/02-branches-and-pr.md) — trunk-based and GitHub Flow, PR hygiene, required checks.
* [references/03-revert-and-recovery.md](references/03-revert-and-recovery.md) — revert vs reset, reflog, lost commits, bisect.
* [references/04-hooks.md](references/04-hooks.md) — pre-commit, commit-msg, and pre-push hooks as quality gates.
* [templates/commit-msg.txt](templates/commit-msg.txt) · [templates/pull-request.md](templates/pull-request.md) — standard templates.
* [examples/release-branch-hygiene.md](examples/release-branch-hygiene.md) — fictional release branch preparation.
* `scripts/pr-size.mjs` — PR size check via `git numstat`; `--base`, `--strict`, `--selftest`.
