# Module 01: Freshness and Vulnerabilities (Online Pass)

The local scan (`dep-audit.mjs`) uses no internet. This pass is the only place that requires it.

## Procedure

1. `npm audit --audit-level=high` (or `pnpm audit`, `yarn npm audit`) — list vulnerabilities by severity.
2. `npm outdated` — version lag; separate patch, minor, and major.
3. Decisions per vulnerability: **fix** (update) / **mitigate** (runtime control, flag) / **defer** (false positive — record rationale and review date).
4. Major updates — separate PRs linking migration notes; then full CI and `test-craft`.

## Update Policy (Default Proposal)

- Patch: automatic or weekly with green CI.
- Minor: manual, batched by area (framework separate from tooling).
- Major: interactive only, with CHANGELOG note and observation window.

## Recording Decisions

Every deferred vulnerability goes into `SECURITY-ACCEPT.md` (or a `docs/` section): id, severity, why unfixed, review date. Without this, "deferred" means "forgotten".
