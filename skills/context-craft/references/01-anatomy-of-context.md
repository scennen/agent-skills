# Module 01: Anatomy of Agent Context

## Tier 1. Frontier (Visible Before Selecting a Skill)

`name` + `description` from frontmatter. This is the router's only signal: "when to activate, not what is inside". Cost: read by every agent on every task. One bad description leaks across all sessions.

Rules: action verbs ("check", "build", "split"), applicability boundaries, 40–1024 chars; no content summary; no marketing.

## Tier 2. SKILL.md Body (Working Memory)

Behavior contract: manifesto, algorithm, prohibitions, completion criteria, links. Everything needed for 90% of skill tasks. Cost: loaded in full on activation.

Rules: ≤ ~13 KB; lists and tables instead of prose. Every section answers "what to do at this step"; hotlinks to references instead of inlining.

## Tier 3. references/ (Cold Storage)

Details, checklists, templates, examples — read on phase demand. Naming `NN-name.md`; links from `SKILL.md` must resolve.

## What Must Never Move to Tier 3

Anti-manifesto (hard prohibitions), skill law, completion criteria — these govern decisions; they fail in cold storage.

## Heuristic: "Where to Put a Line"

1. Needed in most tasks without external signals? → body.
2. Needed in one phase or on a task keyword? → references.
3. Needed only by a human configuring the collection? → README/CONTRIBUTING, not `SKILL.md`.
