---
name: diagram-craft
version: 1.0.0
description: >-
  Diagrams as code (Mermaid/Graphviz): pick the type by question (flowchart,
  sequence, ER, state, gantt), enforce style and quality (<= 15-20 nodes, single
  direction, labeled edges), generate skeletons (scripts/diagram-skeleton.mjs),
  and link to docs/plans and DB schemas. Zero-dep: GitHub renders natively.
  Activates on: "draw an architecture diagram", "make a process flowchart",
  "generate mermaid for ER/sequence", "add a diagram to README/spec".
---

# Diagram Craft: One Diagram Per Question

This skill answers one question: **what picture will the reader see, and what question does it answer?** A diagram is not decoration; it is an answer in graph form. If you cannot state a question for the diagram, skip the diagram and use a table or list.

**The Law of the Skill:** one diagram answers one question. Delete everything that does not serve that question.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ A "whole system at once" diagram with 40 nodes and 80 edges that nobody reads.
   * **Instead:** slice to ≤ 15–20 nodes. Put the second question in a second diagram.
2. ❌ Decorative nodes without action labels ("Service", "Database", "Client").
   * **Instead:** name nodes with actions or entities ("Verify signature → payment").
3. ❌ Using a diagram to settle an open debate.
   * **Instead:** run Doubt Gate or an interview first, then draw the chosen option.
4. ❌ An image that silently goes stale.
   * **Instead:** store diagrams as code in the repo next to what they describe. Update them with code (`doc-sync`).
5. ❌ Mixing three directions (left-to-right, then top-to-bottom, then back).
   * **Instead:** use one direction for the entire diagram.

---

## 🧭 Protocol (5 Steps)

1. **Question.** Write one sentence: "What happens when the user clicks Pay?" If you cannot write it, do not draw.
2. **Type.** Map the question to a type: "what and in what order" → `sequence`; "what connects to what" → `flowchart`. "How data is structured" → `erDiagram`; "states and transitions" → `stateDiagram`; "when and how long" → `gantt`. See `templates/diagram-questions.md`.
3. **Skeleton.** Run `node skills/diagram-craft/scripts/diagram-skeleton.mjs --type sequence --title "Payment"` to generate the frame in one second.
4. **Fill.** Use verb-based nodes, label edges, keep ≤ 15–20 nodes, and use at most 2 color classes (accent + neutral).
5. **Verify.** Render in GitHub, IDE preview, or mermaid.live. Check if it reads in 10 seconds with clear labels and no overlaps. If not, simplify.

## 🤝 Related Skills

`intent-pipeline` (specs/plans: diagrams for `SPEC.md`/`TICKETS.md`), `backend-craft` (ER for schemas), `observe-ops` (runbook diagrams), `doc-sync` (diagram freshness on structural changes), `release-conductor` (deploy sequences).

## References

* [references/01-choosing-type.md](references/01-choosing-type.md) — question-to-type mapping; when NOT to draw a diagram.
* [references/02-mermaid-patterns.md](references/02-mermaid-patterns.md) — `flowchart`, `sequence`, `erDiagram`, `stateDiagram`, `gantt` syntax and examples.
* [references/03-style-and-quality.md](references/03-style-and-quality.md) — style rules: nodes, edges, directions, colors, density.
* [references/04-anti-patterns.md](references/04-anti-patterns.md) — common failures, fixes, and where to store diagrams.
* `templates/diagram-questions.md` — type selection table.
* `examples/billing-subscription-flow.md` — fictional sequence and ER diagrams for subscription billing.
* `scripts/diagram-skeleton.mjs` — skeleton generator (`--type`, `--title`, `--selftest`).
