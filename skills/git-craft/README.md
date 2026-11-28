# Git Craft: History as an Artifact

> This skill guides team git discipline. It covers conventional commits, short-lived branches, PR hygiene, safe reverts, reflog recovery, and fast quality hooks.

## Skill Focus

A typical failure: a history of "wip" and "fix" commits hides why changes exist. It also blocks reliable rollbacks. This skill makes history readable, bisectable, and ready for a CHANGELOG.

## When to Activate

1. Format a commit and its message using conventional commits.
2. Prepare a PR: check size, write a description, and split into slices.
3. Roll back or recover code with revert, reflog, and bisect.
4. Set up git hooks and commit-msg checks in a repository.

## What Is Inside

* `scripts/pr-size.mjs` — zero-dep PR size checker (`git numstat` against base; `--max`, `--strict`, `--selftest`).
* `references/01-commits.md` — conventional commits: types, scope, `!`, footers, and good or bad examples.
* `references/02-branches-and-pr.md` — trunk-based flow, branch naming, required checks, and merge policy.
* `references/03-revert-and-recovery.md` — revert vs reset, reflog, bisect, and force-push discipline.
* `references/04-hooks.md` — pre-commit, commit-msg, and pre-push hooks.
* `templates/commit-msg.txt`, `templates/pull-request.md` — standard templates.
* `examples/release-branch-hygiene.md` — fictional history cleanup before a release.

## Role in the Development Cycle

This skill supports `release-conductor` (releases and rollbacks) and `code-review-craft` (what to check in PRs). It also feeds CHANGELOG generation via `doc-sync`.

## Boundaries

This skill does not replace code review or configure CI matrices (see `release-conductor`). It does not override your hosting merge policy; it adds discipline on top.
