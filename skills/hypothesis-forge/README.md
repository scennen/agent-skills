# Hypothesis Forge: Demand Before Code

> Idea → testable hypothesis → customer interviews → cheap experiment → MVP with kill/pivot/continue criteria.

## When to Activate

1. "Does it make sense to build X?", "test this hypothesis", or "is there demand?".
2. "Customer development", "JTBD interview", or "write a customer interview script".
3. "Write a value proposition" or "value proposition canvas".
4. "Plan an MVP", "what is the minimum scope", or "MVP experiment".

## Focus

An expensive failure in early products: teams write code before checking demand. This skill compresses validation into days. You write a hypothesis with a metric, run JTBD interviews, test cheaper than code, and define an MVP with kill/pivot/continue rules.

## What Is Inside

* `references/01-customer-development.md` — JTBD interviews: rules, 8-question script, and signal synthesis.
* `references/02-value-proposition.md` — value proposition card and validation with customer words.
* `references/03-demand-experiments.md` — experiment catalog (fake door, waitlist, concierge, smoke landing page, survey) with kill/pivot/continue criteria.
* `references/04-mvp-definition.md` — MVP definition and handoff to `intent-pipeline` specs and slices.
* `templates/hypothesis.md`, `templates/mvp-experiment.md` — standard artifacts.
* `examples/bakery-subscription.md` — fictional end-to-end cycle from hypothesis to MVP criteria.

## Role in the Development Cycle

This skill runs before `intent-pipeline`: you test demand before writing a brief. The output is `HYPOTHESIS.md`, which feeds stages 0–1 of the pipeline. The skill returns at stage 6 to measure results against MVP criteria.

## Related Skills

| Neighbor | Role |
| :--- | :--- |
| `discovery-scout` | Facts before the hypothesis (market, competitors, alternatives). |
| `grill-me` | Owner decision after signals (not a customer interview). |
| `persuade-landing` | Smoke landing page for the experiment. |
| `intent-pipeline` | MVP contour: spec "## MVP", slice 01 = MVP, measurement by criteria. |
| `prompt-compiler` | Compiles the build prompt once the hypothesis is confirmed. |
