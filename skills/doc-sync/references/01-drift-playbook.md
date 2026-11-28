# Module 01: Drift Playbook — What to Fix First

## Reader-Impact Order

1. Commands in `README.md`: does `npm run ...` work? Readers copy and fail first here.
2. Versions and counters (catalog, frontmatter, `CHANGELOG`, `package.json`).
3. File and directory links (dead `skills/<name>/` paths).
4. Example outputs in docs vs actual output (did scripts change?).
5. Feature descriptions vs actual code.

## Drift Classes and Fixes

| Class | Symptom | Fix |
| :--- | :--- | :--- |
| Versions | Catalog ≠ frontmatter; `CHANGELOG` ≠ `package.json` | Bump in a small fix; add CI gate |
| Counters | "# 13 skills" when 20 directories exist | Update the line; run `doc-drift.mjs` |
| Links | `skills/foo/` does not exist | Remove the row or create the target |
| Commands | `npm run x` missing in `package.json` | Remove or rename; verify by running |
| Promises | "Script does X", but it does Y | Fix text or code (whichever is cheaper); fact rules text |

## Editing Rules

- Keep one source of truth: version lives in frontmatter/`package.json`; gate the rest.
- Never rewrite past `CHANGELOG` entries; record corrections in a new entry.
- After editing, re-scan to zero and attach the output to the report.
