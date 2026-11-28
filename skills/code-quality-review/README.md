# Code Quality Review

`code-quality-review` guides code review, refactoring, deep module architecture, and test-value evaluation. It synthesizes proven engineering practices from `codebase-design`, `code-review-and-quality`, `test-value`, `ponytail-review`, `multi-reviewer-patterns`, and `karpathy-guidelines`.

## When to Apply

* You review a pull request, diff, or multi-file change before merging.
* A module feels over-engineered with pass-through wrappers or deep nesting.
* You want to verify that existing or new tests catch real regressions.

## Modules

* [`SKILL.md`](SKILL.md) — Anti-manifest, core law, skill navigator, and review protocol.
* [`references/01-five-axis-review.md`](references/01-five-axis-review.md) — Five-axis review rubric, structural refactoring recipes, finding deduplication, and severity scale.
* [`references/02-tdd-and-test-value.md`](references/02-tdd-and-test-value.md) — Deep module design, deletion test, RED-GREEN TDD loop, and three test-value questions.
