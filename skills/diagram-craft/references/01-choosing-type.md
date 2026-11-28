# Module 01: Question → Diagram Type

| Reader's Question | Type | Poor Fit |
| :--- | :--- | :--- |
| "What connects to what and where does it go?" (architecture, data flow) | `flowchart LR/TD` | `sequence` (loses call order) |
| "In what order do services or people communicate?" | `sequenceDiagram` | `flowchart` (loses order) |
| "How are data and relations structured?" | `erDiagram` | `classDiagram` (unless modeling code classes) |
| "What states and transitions does an object have?" | `stateDiagram-v2` | `flowchart` (loses state semantics) |
| "When do we do each task and how long does it take?" | `gantt` | `stateDiagram` |
| "Who sends what in queues or topics?" | `flowchart` with edge labels | `sequence` for static topologies |
| "How does the system decompose into levels?" | C4-ish: `flowchart` + `subgraph` | one "full C4" diagram (unreadable) |

## When You Do NOT Need a Diagram

- The answer is a list of ≤ 7 items: a numbered list is faster and clearer.
- "Architecture" fits in one sentence ("frontend + Postgres"): one line of text is enough.
- The question is "which is better, A or B?": use a comparison table, not a graph.
- The image duplicates code (every table column): link to code and show only key relations in ER.

## Width Rule

Keep ≤ 15–20 nodes per diagram. More nodes mean you are answering two questions: split them.

## Where Diagrams Live

Store design diagrams in `docs/plans/<slug>/`. Store invariants next to code in `docs/` or `README.md`. Wrap Mermaid code in a ` ```mermaid ` fenced block so GitHub and IDEs render it without plugins.
