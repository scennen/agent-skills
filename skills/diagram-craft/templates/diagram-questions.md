# Choosing Diagram Type by Reader Question

| Reader Asks | Draw | Do Not Draw |
| :--- | :--- | :--- |
| "In what order do services communicate?" | `sequenceDiagram` | `flowchart` |
| "What leads where, who depends on whom?" | `flowchart LR/TD` | `sequence` |
| "How are data and relations structured?" | `erDiagram` | `classDiagram` |
| "What states does an object pass through?" | `stateDiagram-v2` | `flowchart` |
| "When do we do each task and for how long?" | `gantt` | `stateDiagram` |
| "How do options A and B differ?" | table | diagram |
| "What is inside the system at a high level?" | `flowchart` + `subgraph` (C4-ish) | 40-node "world map" |

**Formula:** one-line question · type from table · skeleton via `diagram-skeleton.mjs` · ≤ 20 nodes · verb-labeled edges.
