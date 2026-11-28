# Module 03: Style and Quality

## Nodes: Actions, Not Places

Weak: `DB`, `Service`, `Client`. Strong: `Verify webhook signature`, `Retry charge (3×)`, `Write SUBSCRIPTION`. A verb answers "what happens here".

## Single Direction

The whole diagram flows one way (`LR` or `TD`). Loops within one node are an exception. Label backward edges clearly ("return to step 2 on decline").

## Edges: Use a Verb

Write `A -->|"charge(1000)"| B`, not a bare line. An edge label names a call, event, or data payload, not "goes to".

## Color: Two Accents Maximum

```mermaid
flowchart LR
  A[Normal]:::neutral --> B[Critical]:::accent
  classDef neutral fill:#f5f5f5,stroke:#999
  classDef accent fill:#fee2e2,stroke:#dc2626,stroke-width:2px
```

Use red/accent only for R2 steps (money, auth, migrations). More than two colors creates visual noise.

## Density

- Keep ≤ 15–20 nodes. Split if you have ≥ 3 disconnected islands.
- Fix crossing edges by reordering node declarations.
- Use default font. Wrap long labels with `<br/>` inside nodes.

## Labels

- Add a diagram title (`---\ntitle: …\n---` or first line) so readers know what they see.
- Use `autonumber` in `sequenceDiagram` so PR reviews can cite step numbers.
- Explain debated choices with `Note over X: why`.

## Quality Checklist (Before Committing)

- [ ] Stated the diagram's question in one line
- [ ] ≤ 20 nodes, single direction, labeled edges
- [ ] No crossing edges or disconnected islands
- [ ] Render checked (GitHub/IDE/live); readable in 10 seconds
- [ ] Stored next to the code or spec it describes
