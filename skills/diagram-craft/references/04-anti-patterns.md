# Module 04: Common Failures

## "World Map" — Diagram About Everything

Symptom: 40 nodes ("Frontend / Backend / DB / Cache / Queue / CDN / Monitoring…"). Reading takes 10 minutes with zero clarity.
Fix: one question → one slice. "How does a payment request flow?" needs ≤ 8 nodes.

## Code-Duplicate Diagram

Symptom: `erDiagram` lists every column of every table.
Fix: show entities, relations, and keys only. Link to migrations or schema files for columns.

## Mixed Abstraction Levels

Symptom: `User → React → useEffect → fetch → API → controller → pg.Pool → SELECT …` mixes a person and SQL in one chain.
Fix: keep one abstraction level per diagram. Put lower-level details in a separate diagram or link.

## Stale Silent Diagram

Symptom: shows "how it was planned", while code has long changed.
Fix: store diagrams in the repo next to code. Update the diagram in the same PR as structural changes, or delete it.

## Decorative Colors and Icons

Symptom: a rainbow of 8 colors and pretty nodes with no labels.
Fix: use two accents maximum. Explain color meaning in a legend, or omit color.

## Mermaid + Manual SVG Edits

Symptom: hand-editing generated SVG, so the next render overwrites everything.
Fix: edit only the Mermaid source. Treat SVG/PNG as build artifacts.

## Where to Store

| Context | Location |
| :--- | :--- |
| Feature design | `docs/plans/<slug>/` in SPEC/TICKETS or `arch.mmd` |
| Architecture invariant | `docs/architecture/` next to code |
| Incident/runbook | `runbooks/<name>.md` (`observe-ops`) |
| Product README | short sequence/ER for newcomers |
