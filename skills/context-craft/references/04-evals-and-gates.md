# Module 04: Evals and Collection Gates

Untested context degrades silently. Three loops:

## 1. triggers.json (Routing Regression)

3 `should` + 3 `should_not` per skill; total accuracy ≥ CI threshold (100% in this collection, 132 tests). Rules: `should_not` must not contain unique description stems (tested by mutating prompts); new skills must add an entry before merge.

## 2. golden (Behavioral)

Collection scripts must have selftest/fixture; golden runs them without external dependencies. Behavior change = new golden case, not editing an old one.

## 3. Collection Gates (validate / ci / doc-drift)

- frontmatter: `name` = directory, `version` semver, `description` 40–1024;
- README ≥ 400 chars; local links resolve;
- CSVs parse as RFC4180; copies of CSV/search/AGENTS.md match byte-for-byte;
- catalog budget ≤ 15000 (module 02);
- description Jaccard ≤ 0.35 (soft warning).

## When to Update What

| Change | Action |
| :--- | :--- |
| New skill | triggers +6, catalog README, budget, doc-drift |
| New section in SKILL.md | measure size; if > 15 KB, split (module 03) |
| Rename reference | update all links (validator catches), skill README |
| Edit description | run triggers; manually check other skills' `should_not` |
