---
name: doc-sync
version: 1.0.1
description: >-
  Documentation freshness skill. Catches drift between docs and reality:
  catalog versions vs frontmatter, "# N skills" vs actual count, counters vs
  directories, package.json vs CHANGELOG.md, and broken skill directory links
  (doc-drift.mjs, exit 1 on drift). Runs a cycle: scan, prioritize by reader
  impact, apply surgical fixes, and re-scan to 0 findings. Activates on:
  "update README", "check doc drift", "doc drift", "sync versions in docs",
  "check links in docs".
---

# Doc Sync: Documentation vs Reality

This skill answers one question: **do the docs tell the truth?** It does not rewrite prose for style. It finds measurable drift and fixes it surgically.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ Eyeballing docs and saying "looks consistent".
   * **Instead:** run `scripts/doc-drift.mjs` for measurable checks (catalog ↔ frontmatter, CHANGELOG ↔ `package.json`).
2. ❌ Mass-rewriting documentation without a reason.
   * **Instead:** fix only mismatches found by the scanner or verified by fact.
3. ❌ Bypassing the CI gate when editing docs.
   * **Instead:** run `doc-drift.mjs` in CI: drift = red build.
4. ❌ Promising commands, files, or versions in docs that do not exist in code.
   * **Instead:** every promise must be verifiable by running a command.
5. ❌ Duplicating sources of truth.
   * **Instead:** keep one source of truth (frontmatter or `package.json`); link or gate the rest.

**The Law of the Skill:** measure drift first, apply surgical fixes, then re-scan to zero.

---

## 🧭 Protocol (5 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Scan:** `node skills/doc-sync/scripts/doc-drift.mjs . --json` | [scripts/doc-drift.mjs](scripts/doc-drift.mjs) |
| 2 | **Prioritize:** fix what readers hit first (catalog, commands, versions) | [references/01-drift-playbook.md](references/01-drift-playbook.md) |
| 3 | **Fix:** surgical edits only; never alter past CHANGELOG entries | [references/02-api-doc-sync.md](references/02-api-doc-sync.md) |
| 4 | **Re-scan:** until 0 findings; attach output to the report | [templates/drift-report.md](templates/drift-report.md) |
| 5 | **Gate:** `doc-drift.mjs` fails CI on drift | `skill-forge` gates |

---

## 📎 doc-drift.mjs (What It Checks)

1. `README.md` catalog: version in each skill row == `frontmatter` of its `SKILL.md`.
2. Every `skills/<name>/SKILL.md` has a catalog row.
3. "# N skills" count == actual number of skill directories.
4. `package.json` version has a section in `CHANGELOG.md` and it is first.
5. Links to `skills/<name>/` in `README.md` point to existing directories.

```bash
node skills/doc-sync/scripts/doc-drift.mjs .          # report
node skills/doc-sync/scripts/doc-drift.mjs . --json   # for CI
```

Exit codes: `0` — clean; `1` — drift found; `2` — usage error.

---

## 🤝 Related Skills

* `skill-forge` — `validate.mjs` catches skill structure errors; `doc-drift.mjs` catches cross-doc drift.
* `code-janitor` — deletes dead files; `doc-sync` fixes live docs that lie.
* `intent-pipeline` — stage artifacts live in `docs/plans/<slug>/`; the scanner checks them too.
* `release-conductor` — `release-check.mjs` checks `CHANGELOG` ↔ version; `doc-sync` extends this to `README` and catalog.
