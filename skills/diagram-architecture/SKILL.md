---
name: diagram-architecture
version: 1.0.0
description: >-
  Creates clear system architecture diagrams, flowcharts, state machines, and
  table-based ERD models in HTML, SVG, and Mermaid. Enforces a 4-of-10 visual
  density budget (at most 9 primary nodes), 9 behavioral semantic patterns
  (queues, paved-road trust boundaries, lifecycles), and FK-indexed ERD rules.
  Trigger when sketching service topologies, database ERDs, request flows, or
  state lifecycles.
---

# Diagram Architecture: Clear System Schemas and Data Models

This skill answers one core question: **Will a reader grasp this diagram faster than one paragraph of prose?** It does not build metric dashboards. It turns complex topologies, state lifecycles, and SQL schemas into clean visual diagrams.

---

## 🚫 Anti-Manifest (Forbidden Practices)

1. ❌ Drawing a diagram when a table or list communicates better.
   * **Instead:** Use a table to compare attributes and a list for linear steps. Draw diagrams only for relationships and branching.
   * **Why:** Weak diagrams slow readers down and bury meaning inside boxes.
2. ❌ Cluttered canvases with 15–30 nodes and crossing edge webs.
   * **Instead:** Target **4/10 density** and at most **9 primary nodes** per diagram. Split larger scopes into two diagrams.
   * **Why:** Readers stop scanning a diagram once it needs a reading manual.
3. ❌ Highlighting half the boxes and leaving unlabeled arrows.
   * **Instead:** Accent only **1–2 focal nodes**. Label every edge with an action, protocol, or transition condition.
   * **Why:** Overused accents flatten hierarchy, while unlabeled arrows carry zero information.
4. ❌ Relying on animation instead of a readable static frame.
   * **Instead:** Make every diagram self-explanatory in a still snapshot with clear state labels and boundary lines.
   * **Why:** Documentation pages, pull requests, and PDF exports disable animations.

**Core Law:** A diagram is complete when nothing left can be removed, not when the last node lands.

---

## 🧭 Skill Navigator

| Task | Guide |
| :--- | :--- |
| Choosing among 9 semantic patterns (queues, perimeters, lifecycles) | [01-semantic-patterns.md](references/01-semantic-patterns.md) |
| Layout geometry rules, edge routing, and table-style ERD standards | [02-layout-and-erd.md](references/02-layout-and-erd.md) |

---

## ⚙️ Fast Diagramming Workflow (5 Steps)

1. **Test necessity.** If prose or a markdown table reads faster, skip the diagram.
2. **Pick a semantic pattern.** Select a behavioral model from Module 01, then pick a format (Architecture, Sequence, ERD, Flowchart, State).
3. **Set a node budget.** Keep at most 9 main nodes, merge paired steps, and prune redundant links.
4. **Align flow geometry.** Route the primary path left-to-right or top-to-bottom. Place storage on one side and retries in an open lane.
5. **Verify the static frame.** Confirm label legibility at README column width without colliding text or edges.

---

## 🤝 Related Skills

* `backend-craft` — Supplies SQL tables, RLS policies, and transaction flows for ERD and Sequence diagrams.
* `security-audit` — Defines trust perimeters and blocked bypass paths for security architecture diagrams.
* `intent-pipeline` — Captures architectural diagrams inside specifications and decision records.
* `docs-and-mcp` — Exports finished diagrams and reports into HTML, SVG, and PDF documents.
