# Module 02: Branches and PRs

## Models

- **Trunk-based (default):** `main` always builds. Branches `type/short-name` live <= 2–3 days. Merge `main` into your branch daily. Use feature flags instead of long-lived branches.
- **GitHub Flow:** For projects without feature flags. Use short branches and merge into `main` via PRs with previews.
- Release branches apply only when stabilizing a major release. Keep `main` always green.

## PR Hygiene

1. Size: <= ~400 added lines (`scripts/pr-size.mjs --strict`). Split larger PRs into vertical slices.
2. Atomicity: one story, one goal. Put mechanical edits (formatting, renames) in a separate PR.
3. Description: what changed, why, how to verify, risk zones (from `code-review-craft`), and UI screenshots.
4. Required checks must be green. R2 zones need owner review. Never merge on red CI, even if "flaky".

## Branch Naming

Use `feat/promo-codes`, `fix/null-lastlogin`, or `chore/deps-november`: type, slash, and 2–4 words. Never use personal branch names (`my-branch`) or dates.

## Required Checks (Minimum)

Build, unit tests, lint/types, security scan, and frontend budget check. In this repository, run `npm run validate && npm run ci`.

## Merging

- `squash`: clean linear history and easy single-PR revert.
- `merge commit`: preserves atomic branch commits when commits are meaningful.
- `rebase`: use only on your own branch; never rewrite published history.
