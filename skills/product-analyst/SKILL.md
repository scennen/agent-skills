---
name: product-analyst
version: 1.1.0
description: >-
  Product analyst skill: turns an idea into testable requirements and
  measurable success. Gathers functional and non-functional requirements
  (performance, availability, security, scale, compliance): MoSCoW
  prioritization, conflict protocol, traceability "requirement -> story ->
  test". Selects success metrics: funnel, retention, CAC/LTV, NPS/CSAT;
  "metric -> decision" rule. Documentation: spec with acceptance criteria,
  INVEST user stories, Now/Next/Later roadmap with milestones and kill/scale
  criteria. Artifacts in docs/plans/<slug>/. Activates on: "write a spec",
  "gather requirements", "which metrics to pick", "write user stories",
  "build a roadmap".
---

# Product Analyst: Requirements, Metrics, Specs

This skill answers: **what must the system do, for whom, and how do we know it worked?** It does not write code or run user interviews (`grill-me` and `hypothesis-forge` do that). It turns a validated idea into a cleanly testable specification.

---

## 🚫 Anti-Manifesto (What the Skill Forbids)

1. ❌ Prioritizing functional requirements while treating non-functional ones as "we'll figure it out".
   * **Instead:** NFRs (performance, availability, security, scale, compliance) are gathered separately and have acceptance criteria.
   * **Why:** "Slow, but per spec" is a classic release failure.
2. ❌ Defining metrics after release.
   * **Instead:** success metrics and the event dictionary are part of the spec before the first line of code.
3. ❌ Vanity metrics without a decision ("views grew").
   * **Instead:** every metric leads to a decision: continue / pivot / scale / kill.
4. ❌ Spec for the spec's sake: requirements with no way to verify.
   * **Instead:** every requirement has an acceptance criterion ("how to verify") and an owner.
5. ❌ Conflicting requirements deferred "for later".
   * **Instead:** a conflict table + owner decision recorded in the spec.
6. ❌ Date-based roadmap without criteria.
   * **Instead:** milestones with metrics; only those that hit targets advance, the rest are kill/pivot.

**Skill law:** everything written in the spec is measurable or deliberately excluded.

---

## 🧭 Protocol (6 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Context:** read `PASSPORT.md` (scope, R2 zones) and `HYPOTHESIS.md`/`BRIEF.md` if present | `intent-pipeline` |
| 2 | **Gather requirements:** FR (behavior) + NFR (quality); each with acceptance criterion and owner | [references/01-requirements-craft.md](references/01-requirements-craft.md) |
| 3 | **Prioritize and resolve conflicts:** MoSCoW; conflict table → owner decision | [references/01-requirements-craft.md](references/01-requirements-craft.md) |
| 4 | **Product analytics:** 3–5 success metrics, funnel, retention, unit economics (CAC/LTV), NPS/CSAT; `object_action` event dictionary | [references/02-product-metrics.md](references/02-product-metrics.md) |
| 5 | **Documents:** Spec ([templates/tz-spec.md](templates/tz-spec.md)), requirements register, user stories (INVEST), roadmap ([templates/roadmap.md](templates/roadmap.md)) | [references/03-tz-and-roadmap.md](references/03-tz-and-roadmap.md) |
| 6 | **Gate:** `gate.mjs 3` on `SPEC.md`; traceability requirement → US → test/ticket closed | [references/01-requirements-craft.md](references/01-requirements-craft.md) |

Artifacts in `docs/plans/<slug>/`: `TZ.md` (or a section in `SPEC.md`), `REQUIREMENTS.md`, `ROADMAP.md`.

---

## 🤝 Links to the Collection

* `hypothesis-forge` — demand signals: input for requirements ("what is promised to the user").
* `grill-me` — the owner makes conflict decisions through an interview.
* `intent-pipeline` — spec goes into Stages 3–4; Stage 6 measurement runs against the spec's "Success Criteria".
* `persuade-landing` — landing page benefit copy from the value card and metrics.
* `doc-sync` — checks that README/SPEC have not drifted from code.
* `web-ultimate-builder` (Module 17) — `object_action` event dictionary and A/B loop.

## Example

`examples/booking-tz.md` — fictional spec excerpt for a meeting room booking service: requirements with acceptance criteria, 3 success metrics, and a roadmap milestone.

* [Object-Action Event Vocabulary](references/object-action.md)
