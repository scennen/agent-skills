# Diagram Craft: One Diagram Per Question

> This skill teaches agents to pick and draw Mermaid diagrams as code. Match the reader's question to a type (`flowchart`, `sequence`, `erDiagram`, `stateDiagram`, or `gantt`). Keep ≤ 15–20 nodes, labeled edges, and one accent color. A zero-dep script generates the skeleton, and GitHub or your IDE renders it. Diagrams live next to code and change with it.

## Skill Focus

A common failure is a 40-node "whole system" diagram that nobody reads, or an image that silently drifts from code. This skill makes each diagram answer one specific question. Keep it short, readable, and version-controlled.

## When to Activate

1. You need an architecture, flow, or data diagram for a spec, ticket, or README.
2. Someone asks "draw how this works", and you must pick the type by question, not habit.
3. You need an ER diagram for a migration (cross-check with `backend-craft`).
4. You need a sequence diagram for a deploy or incident runbook.

## What Is Inside

* `scripts/diagram-skeleton.mjs` — zero-dep skeletons for 5 types (`--type flowchart|sequence|er|state|gantt`, `--selftest`).
* `references/01-choosing-type.md` — question-to-type mapping; when to skip a diagram.
* `references/02-mermaid-patterns.md` — syntax and working examples for 5 types.
* `references/03-style-and-quality.md` — verb-based nodes, single direction, ≤ 2 colors, quality checklist.
* `references/04-anti-patterns.md` — "world map", code-duplicate diagrams, mixed levels, stale diagrams, and storage paths.
* `templates/diagram-questions.md` — type selection table.
* `examples/billing-subscription-flow.md` — fictional sequence and ER diagrams for subscription billing.

## Role in the Development Cycle

This skill locks in understanding. Use it at stages 3–4 of `intent-pipeline`. Keep invariants next to code, and let `doc-sync` check freshness.

## Boundaries

This skill does not draw interactive or canvas web diagrams. It does not store diagram history. It does not replace a decision: run Doubt Gate first, then draw.
