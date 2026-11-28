# 01. Nine Semantic Diagram Patterns

Choose the semantic pattern (what the system does) before choosing the chart format (how you draw it).

| Reader Takeaway | Semantic Pattern | Best Diagram Type |
| :--- | :--- | :--- |
| Many sources press against one capped resource | Queue and Bottleneck (Fan-in) | Data flow / Process |
| Identical slots repeat across each pipeline stage | Stage-by-Slot Matrix | Process / Table |
| Unstructured dialog turns into structured records | Prose-to-Structured Record | Data flow |
| Two policy paths diverge at a single check | Policy Trace Comparison | Flowchart |
| Where the trust boundary sits and blocks bypasses | Paved Road Perimeter | Architecture |
| Which layer (code, CI, prod) enforces each control | Surface Control Catalog | Layer stack |
| How defense layers shrink risk without hitting zero | Compensating Control Layers | Layer stack |
| Which I/O sub-blocks and links compose one node | Traceable Decomposition | Tree |
| How an entity moves through waits, retries, and end | Lifecycle State Map | State Machine |

---

## 🎯 Mandatory Rules for Key Patterns

1. **Queue and bottleneck:** Show exact rate units (`8/hour`, `3 slots`), queue depth, and both outcomes (accepted / rejected).
2. **Paved Road perimeter:** Terminate forbidden paths at the boundary with a stop mark. Never draw bypass arrows entering the protected zone.
3. **Policy trace comparison:** Keep identical check order across both columns. Distinguish `SKIPPED` from `NOT REACHED` and highlight the first divergence.
4. **Compensating layers:** Never claim the final layer reduces risk to zero. Display the remaining residual risk and its response plan.
