# Module 04: Quality Hooks

Hooks are fast local gates before CI. CI is the final gate. Local hooks do not replace required checks, but they catch obvious errors in seconds.

## Minimum Set

- `pre-commit`: lint and format staged files (`lint-staged`) or run the collection validator (`npm run validate`).
- `commit-msg`: validate conventional commits (`grep -E '^(feat|fix|docs|...)(\([^)]+\))?!?: .+'`) and fail with a hint.
- `pre-push`: fast check (`npm run ci` or unit tests only). Run the full suite in CI.

## Zero-Magic Setup

Run `git config core.hooksPath .githooks` and version scripts inside `.githooks/`. For Node projects, use `husky` and `lint-staged`. Never rely on each developer configuring hooks by hand.

## Do Not Disable "for Speed"

Use `--no-verify` only as a one-time exception with a PR note ("hotfix, hook broken, issue opened"). If people bypass a hook often, disable it and discuss it in retro.

## This Repository as an Example

Repository gates: `npm run validate` (skill validator), `npm run ci` (golden and matrices), `npm run verify` (8 steps). Hooks and CI run the exact same commands.
