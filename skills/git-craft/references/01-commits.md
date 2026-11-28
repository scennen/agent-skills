# Module 01: Conventional Commits

Format: `type(scope)!: short description in present tense`

## Types

`feat` — new feature · `fix` — bug fix · `docs` — documentation only · `refactor` — no behavior change. `perf` — performance · `test` — tests · `build`/`ci` — build and pipeline · `chore` — other · `revert` — rollback.

`!` after type or scope marks a breaking change. Add a `BREAKING CHANGE: <what changed and how to migrate>` footer. `scope` names the module or domain: `feat(billing): …`.

## Good vs Bad

| Bad | Good |
| :--- | :--- |
| `fix` | `fix(auth): do not update lastLogin on invalid refresh token` |
| `wip wip` | Do not commit; use `git stash` instead |
| `update` | `build(deps): express 4.19 → 5.0 (esm-only, breaking)` |
| `Merge branch 'main' into main` | Merge with a clear message or rebase |

## Commit Body

Explain "why", not "what". Include context, alternatives, and incident or ticket links. Leave the body empty only for `chore` and obvious `docs`.

## Footers

`Refs: BILL-88` · `Co-authored-by: …` · `BREAKING CHANGE: …` · `Closes #123`.

## Automation

Enforce types and format in the `commit-msg` hook (Module 04) and in PR CI checks. Set a project template with `git config commit.template`.
