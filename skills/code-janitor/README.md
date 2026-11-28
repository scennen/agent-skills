# Code Janitor: Periodic Codebase Cleanup

`code-janitor` is a skill for safely shrinking a codebase by removing dead code, duplication, and excess complexity.

The central question: **What in this code adds no value and can be safely deleted or simplified?**

## When to Activate

Activate this skill when the user says:

* "clean up the codebase", "remove unused code", "reduce tech debt";
* "find dead files and unused dependencies";
* "simplify complex logic", "collapse duplication", "refactor for simplicity";
* "review maintainability before release".

## YAGNI Gate Before Coding

Module 05: before writing code, follow the ladder: "needed at all → exists in project → solved by dependency/stdlib → minimal solution". Use `templates/yagni-check.md`. Cleanup starts before the first file.

## What the Skill Does

1. **Inventory:** Run `scripts/dead-scan.mjs` and follow the manual playbook (files, exports, components, routes, dependencies, CSS, assets).
2. **Risk Classification:** R0 — delete autonomously, R1 — delete with notice, R2 — require explicit owner confirmation (API, migrations, keys, payments).
3. **Atomic Execution:** Order: "files → exports/dependencies → duplication → simplification". Use one commit per step. Keep tests green after each step.
4. **Report:** Record before/after metrics (files, lines, dependencies, build time) using `templates/cleanup-report.md`.

## Directory Structure

```
code-janitor/
├── SKILL.md                          # manifest: laws, anti-manifesto, 7-step protocol
├── README.md                         # this document
├── references/
│   ├── 01-dead-code-playbook.md      # finding dead code by layer with check commands
│   ├── 02-simplification-moves.md    # 12 simplification moves (before → after → risk)
│   ├── 03-safe-deletion-protocol.md  # risk levels R0/R1/R2, confirmation gates, rollback
│   └── 04-redundancy-sweeper.md      # duplication, redundant queries, cache, alias routes
├── scripts/
│   └── dead-scan.mjs                 # candidate scanner (zero dependencies, report only)
└── templates/
    └── cleanup-report.md             # cleanup pass report format
```

## Tools

```bash
# Scan candidates in the current directory (deletes nothing)
node skills/code-janitor/scripts/dead-scan.mjs .

# Machine-readable report and strict mode for CI
node skills/code-janitor/scripts/dead-scan.mjs . --json
node skills/code-janitor/scripts/dead-scan.mjs . --strict   # exit 1 if candidates found
```

The scanner finds orphan files (0 incoming imports, not entry points), unreferenced exports, and unimported dependencies. The report is a starting point. Verify each candidate against risk levels in `references/03-safe-deletion-protocol.md`.

Limitations: dynamic `import()` and re-exports are only partially visible. Accuracy drops on metaprogramming, so humans and tests have the final say.

## Collection Standards

This skill follows shared standards:

1. Craft Floor — quality bar from `AGENTS.md`.
2. ASD-STE100 — writing standards: active voice, sentences up to 20 words.
3. No stubs: `validate.mjs` from `skill-forge` catches unfinished work markers.

Validate the skill:

```bash
node skills/skill-forge/scripts/validate.mjs
npm run ci
```
