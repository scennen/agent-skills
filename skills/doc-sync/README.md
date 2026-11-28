# Doc Sync: Documentation vs Reality

> ⚠️ **Maintainer-only for agent-skills maintainers.** Scripts in `scripts/` target this collection's layout (repo root, `skills/`, catalog, and CHANGELOG) and do not work in arbitrary user projects. Do not copy them into a user project.
> Catches measurable drift: catalog versions vs frontmatter, skill counts vs reality, CHANGELOG vs `package.json`, and broken links.

## When to Activate

1. "Update README", "check documentation drift", "doc drift".
2. After bumping versions or adding skills — mandatory re-scan.
3. Before a release or merging into `main` (CI gate).

## Focus

Collection docs are updated by hand in several places (catalog, frontmatter, CHANGELOG, `package.json`, skill count). Eventually they drift apart. This skill turns "hope someone notices" into a command with an exit code.

## What Is Inside

* `scripts/doc-drift.mjs` — zero-dep drift scanner (5 checks).
* `references/01-drift-playbook.md` — what to fix and in what order.
* `references/02-api-doc-sync.md` — syncing API contracts and examples.
* `templates/drift-report.md` — drift and fix report format.

## Role in the Development Cycle

Works with `release-conductor` (release gate) and `skill-forge` (structural validation). Makes doc health measurable: CI fails on drift instead of waiting for someone to notice.

## Related Skills

| Neighbor | Role |
| :--- | :--- |
| `skill-forge` | Structural skill validation — `doc-sync` adds document drift checks. |
| `code-janitor` | Removes dead files; `doc-sync` fixes live docs that lie. |
| `release-conductor` | `CHANGELOG` ↔ version check is part of `doc-sync`. |
| `intent-pipeline` | Artifacts in `docs/plans/` are checked by the same scanner. |
