# Module 04: MVP Definition

## What MVP Means in This Skill

An MVP is the minimal end-to-end path where a real user receives value and returns or gives feedback. It is an experiment, not "version 0.1 of the product".

## Definition Builder

1. **For whom:** 1–2 segments from the card, no more.
2. **Scenario:** one path from problem to outcome (e.g., "pick plan → pay → receive first delivery on time").
3. **Must include:** single data source, one interface, real or concierge payment, and built-in feedback (form or chat).
4. **Intentionally excluded:** roles/admin panel, fine-grained settings, i18n, polish, edge cases, and scaling.
5. **Outcome criteria:** continue/pivot/kill metrics from the experiment (week-N retention, repeat payment, completion rate, NPS signal).

## Link to intent-pipeline

- The spec (stage 3) must include a `## MVP` section: for whom, included, excluded, criteria, and kill/pivot.
- The plan (stage 4): slice 01 (or `[MVP]`) is the end-to-end path for a real user. Demo means "works for a stranger", not "builds in browser".
- The build (stage 5): prioritize a real user and feedback over feature completeness.
- Measurement (stage 6): evaluate against `## MVP` criteria. On kill/pivot, open a new `grill-me` branch instead of "finishing and relaunching".

## Common Mistakes

- MVP = "all features, but buggy" — neither minimal nor an experiment.
- MVP without a paid or physical artifact — nothing enters the real world, so the signal is weak.
- Criteria not written before launch — "looks okay" is never informative.
