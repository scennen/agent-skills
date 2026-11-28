# Context Craft: Agent Context Engineering

> This skill designs agent collection content so the agent loads only the context needed for the current task phase: tiers (frontmatter → body → references), descriptions catalog budget (CI gate ≤ 15000 chars), phase navigator, byte-gate for copies, and evals (triggers + golden).

## Skill Focus

Common failure: "just in case" instructions grow into a monolith. The agent burns thousands of tokens on minor tasks and skips rules. This skill enforces budgets and a splitting protocol.

## When to Activate

1. `SKILL.md` or `CLAUDE.md`/`AGENTS.md` grew past 15 KB — time to split.
2. The agent misses rules from instructions — they likely drowned in a monolith.
3. You need discipline gates in another collection (budget, resolvable links, evals).
4. Retrospective: why a skill stopped triggering (Jaccard, triggers).

## What Is Inside

* `scripts/budget-check.mjs` — zero-dep descriptions catalog budget checker (`--json`, `--selftest`).
* `references/01-anatomy-of-context.md` — three tiers: frontier, body, references; cost of each line.
* `references/02-budgeting.md` — budgets, measurements, CI checklist.
* `references/03-refactor-playbook.md` — monolith splitting protocol (section map → verbatim move → navigator → gates).
* `references/04-evals-and-gates.md` — triggers, golden, Jaccard, byte-gates.
* `templates/context-budget.md` — budget table for an external repository.
* `examples/intent-pipeline-case-study.md` — splitting `intent-pipeline` from 31.5 → 13.2 KB.

## Role in the Development Cycle

Meta-quality layer for agent repositories: complements `skill-forge` (generation/validation) and `doc-sync` (version and doc consistency).

## Boundaries

Does not write skill domain knowledge — designs and splits its delivery; the skill owner supplies the content.
