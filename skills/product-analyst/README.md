# Product Analyst: Requirements, Metrics, Specs

> Idea → testable requirements → measurable success → spec and roadmap ready for engineering.

## When to Activate

1. "Write a spec", "gather requirements", "functional and non-functional requirements".
2. "Which metrics to pick", "retention/CAC/LTV/NPS", "success metrics".
3. "Write user stories", "acceptance criteria", "build a product roadmap".
4. Before starting implementation — alongside `intent-pipeline` (spec and plan).

## Focus

Typical failure: requirements are only functional, metrics are invented after release, and nobody verifies the spec. This skill makes requirements testable, metrics decision-driven, and specs ready for engineering without guesswork.

## What's Inside

* `references/01-requirements-craft.md` — FR/NFR, MoSCoW, conflicts, traceability.
* `references/02-product-metrics.md` — funnels, retention, CAC/LTV/NPS, "metric → decision" rule.
* `references/03-tz-and-roadmap.md` — spec structure, user stories, Now/Next/Later roadmap.
* `templates/tz-spec.md` — canonical spec template.
* `templates/roadmap.md` — milestones with metrics and kill/scale criteria.
* `templates/requirements-register.md` — requirements register with traceability.
* `examples/booking-tz.md` — fictional spec excerpt.

## Role in the Development Cycle

Sits between hypothesis and spec: `hypothesis-forge` confirmed demand → `product-analyst` locks what to build and how to measure it → `intent-pipeline` builds it. Connects to Pipeline Stage 6: measuring against spec criteria.

## Links to the Collection

| Peer | Role |
| :--- | :--- |
| `hypothesis-forge` | What is promised to the user — input for requirements. |
| `grill-me` | Conflict decisions — human, not agent. |
| `intent-pipeline` | Spec → Stages 3–6; gates; slice-by-slice build. |
| `doc-sync` | Documentation against actual code. |
| `web-ultimate-builder` | Event dictionary and A/B loop (Module 17). |
