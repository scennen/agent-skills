---
name: dep-hygiene
version: 1.0.0
description: >-
  Dependency hygiene skill: inventory (dep-audit.mjs script: lockfile,
  direct/dev dependencies, exact pins vs ranges, workspace drift), freshness
  and vulnerabilities (online pass separate from local scan), licenses and
  lockfile, and discipline for adding new dependencies (brownfield: only with
  explicit approval). Activates on: "check dependencies", "dep audit",
  "dependency licenses", "what to update", "why install is not reproducible".
---

# Dep Hygiene: Dependencies Under Control

This skill answers: **do we know what the project is built from, and who owns it?** It does not replace `npm audit` (raw data) or `code-janitor` (dead dependencies live there). It structures decisions: what, why, when to update, and what must never be installed silently.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "It's installed, leave it": dependencies without understanding why they exist.
   * **Instead:** inventory → decide "keep / replace / remove" (removal follows `code-janitor` R0/R1/R2).
2. ❌ Silent major upgrades without release notes and rollback plan.
   * **Instead:** one update = one deliberate step; then run CI and `test-craft` gates.
3. ❌ New dependencies in brownfield without owner approval.
   * **Instead:** check existing stack first; justify new ones with ownership cost.
4. ❌ Silently "accepting" a vulnerability because "no time".
   * **Instead:** record decision: fix / mitigate with control / defer with review date.
5. ❌ Different versions of the same dependency in one repo (root vs workspaces).
   * **Instead:** single unified version; review workspace boundaries.

**Skill law:** inventory and consistency first, then freshness and vulnerabilities, never the reverse.

---

## 🧭 Protocol (5 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Inventory:** `node skills/dep-hygiene/scripts/dep-audit.mjs . --json` | [scripts/dep-audit.mjs](scripts/dep-audit.mjs) |
| 2 | **Freshness and vulnerabilities** (online): audit by severity, outdated majors, migration notes | [references/01-freshness-and-vulnerabilities.md](references/01-freshness-and-vulnerabilities.md) |
| 3 | **Licenses and lockfile:** allowed licenses, install reproducibility | [references/02-licenses-and-lockfiles.md](references/02-licenses-and-lockfiles.md) |
| 4 | **Decisions:** update / replace / remove (R0/R1/R2 `code-janitor`) / defer with date | — |
| 5 | **Gates:** CI green after changes; record accepted risks | `release-conductor` |

---

## 📦 dep-audit.mjs (What It Checks)

No internet required. Checks: lockfile (package-lock/yarn/pnpm), version splits between root and workspaces, exact pins vs ranges, direct and dev dependencies. Vulnerabilities and package age are a separate online pass (see `references/01`), intentionally kept external.

```bash
node skills/dep-hygiene/scripts/dep-audit.mjs .          # report
node skills/dep-hygiene/scripts/dep-audit.mjs . --json   # for CI
```

Exit codes: 0 — no fail findings; 1 — has fail findings (e.g., missing lockfile with non-empty dependencies).

---

## 🤝 Collection Integration

* `code-janitor` — dead dependencies are removed via R0/R1/R2 protocol.
* `asset-pipeline` — media asset licenses; `dep-hygiene` — code licenses.
* `release-conductor` — all dependency changes pass through its gates.
* `security-audit` — dependencies in the R2 perimeter are checked before release.
