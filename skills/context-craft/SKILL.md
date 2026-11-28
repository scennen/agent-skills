---
name: context-craft
version: 1.0.0
description: >-
  Context engineering for agent repositories and skill collections: progressive
  disclosure (SKILL.md <= 13 KB, references on demand), descriptions catalog
  budget <= 15000 chars (scripts/budget-check.mjs), phase-loading navigator,
  byte-gate for copies, eval discipline (triggers + golden), and monolith
  splitting checklist. Activates on: "shrink agent instructions", "split
  monolithic SKILL.md", "check context budget", "why agent ignores skill".
---

# Context Craft: Agent Context Engineering

This skill answers: **what exactly does the agent see at each step — and at what cost?** Context is both fuel and budget: every instruction line costs tokens on every task. This skill designs content so the agent loads only what the current phase needs, and nothing more.

**Skill law:** description is the catalog, body is working memory, references are cold storage. Never mix tiers.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "More instructions means more reliability."
   * **Instead:** `SKILL.md` ≤ 13 KB summary; details in `references/`; navigator for "what to load per phase".
2. ❌ Description that retells the entire skill.
   * **Instead:** description = "when to activate", not "what is inside"; collection total ≤ 15000 chars.
3. ❌ Duplicate files without a gate (copies of scripts/CSV, `AGENTS.md`).
   * **Instead:** canonical source + byte-for-byte synced copy under validator.
4. ❌ Instructions without a verifiable completion criterion.
   * **Instead:** gate command (validate/ci/verify) or meaningful evals (triggers + golden).
5. ❌ Splitting a monolith without a section map and anchors.
   * **Instead:** inventory → verbatim move → navigator → link validation (protocol in module 03).

---

## 🧭 Protocol (5 Steps)

1. **Inventory:** count directories, `SKILL.md`, `references`, CSV/scripts; total sizes; top 5 heaviest files.
2. **Measure:** frontier descriptions (char sum) and body sizes; what the agent holds permanently.
3. **Split:** section anchors → `references/0N-*.md` verbatim → `SKILL.md` with summary and phase navigator.
4. **Gates:** byte-gate for copies, catalog budget, resolvable links, evals stay green.
5. **Control:** run evals; triggers did not degrade; growth doc — who adds the next section and at what cost.

## 💸 Budgets (Empirical, from Live Repository)

| Tier | Budget | Why |
| :--- | :--- | :--- |
| description (1 skill) | 40–1024 chars | Full catalog ≈ 3000+ tokens at 22 skills |
| Descriptions catalog | ≤ 15000 chars | Otherwise every session's cost grows silently |
| SKILL.md (body) | ≤ ~13 KB | A 30 KB monolith loads for every minor task |
| references | unlimited, on demand | Cold knowledge stays out of working memory |

Watch zone: `scripts/budget-check.mjs .` prints the actual catalog budget from `skills/*/SKILL.md`; `--selftest` verifies the tool.

## 🤝 Integration with Other Skills

`skill-forge` — scaffold generation and validation; `doc-sync` — README/CHANGELOG/version consistency; `prompt-compiler` — single-prompt structure; `intent-pipeline` — reference monolith split (case study in examples).

## References

* [references/01-anatomy-of-context.md](references/01-anatomy-of-context.md) — three context tiers and the cost of each.
* [references/02-budgeting.md](references/02-budgeting.md) — budgets, measurements, token cost table.
* [references/03-refactor-playbook.md](references/03-refactor-playbook.md) — how to split a monolith painlessly (protocol + case study).
* [references/04-evals-and-gates.md](references/04-evals-and-gates.md) — triggers, golden, Jaccard, byte-gates.
* [templates/context-budget.md](templates/context-budget.md) — budget table for your repository.
* [examples/intent-pipeline-case-study.md](examples/intent-pipeline-case-study.md) — real case: 31.5 → 13.2 KB without contract changes.
* `scripts/budget-check.mjs` — catalog budget check; `--json`, `--selftest`.
