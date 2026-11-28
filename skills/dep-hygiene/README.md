# Dep Hygiene: Dependencies Under Control

> Inventory, workspace consistency, update discipline, and licenses — without silent decisions.

## When to Activate

1. "Check dependencies", "dep audit", "what to update?"
2. Installs are not reproducible (different machines behave differently).
3. "Dependency licenses", "why so many exact pins?"
4. Before adding a new dependency to a brownfield project.

## Focus

Dependencies accumulate silently: versions drift between root and workspaces, lockfiles are forgotten, majors are postponed, licenses go unread. This skill makes inventory routine and decisions deliberate.

## What Is Inside

* `scripts/dep-audit.mjs` — zero-dep scanner: lockfile, versions, exact pins, workspaces.
* `references/01-freshness-and-vulnerabilities.md` — online pass: audit, outdated, update policy.
* `references/02-licenses-and-lockfiles.md` — licenses and reproducibility.

## Role in the Development Cycle

Sits alongside `code-janitor` (cleanup) and `security-audit` (risks): governs "what it is built from", not "how it is written". Release entry goes through `release-conductor`.

## Collection Integration

| Neighbor | Role |
| :--- | :--- |
| `code-janitor` | Dead dependencies → R-protocol deletion. |
| `asset-pipeline` | Media licenses — this skill: npm/pip licenses. |
| `security-audit` | R2 vulnerabilities — blocking release gate. |
| `release-conductor` | Dependency changes pass through its gates. |
