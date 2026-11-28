---
name: hypothesis-forge
version: 1.0.0
description: >-
  Demand validation skill before coding: turns assumptions into testable
  hypotheses. Covers JTBD customer interviews (script and signals), value
  proposition card (segment/pain/gain/alternative/proof), no-code demand
  experiments (fake door, waitlist, concierge/wizard-of-oz, smoke landing page,
  survey), kill/pivot/continue criteria, and MVP definition (minimum scope,
  first end-to-end path, success criteria). Artifact: HYPOTHESIS.md in
  docs/plans/<slug>/. Activates for tasks: "test hypothesis", "validate demand",
  "is it worth building", "customer development", "write value proposition",
  "plan MVP experiment".
---

# Hypothesis Forge: Demand Before Code

This skill answers one question: **do real people need this, and what is the cheapest way to check?** It does not write code or interview the owner about vision (that is `grill-me`). It tests demand with real people before production.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "We know what people need" — an idea without falsification criteria.
   * **Instead:** Write a hypothesis using `templates/hypothesis.md` with a number and deadline before the experiment.
   * **Why:** An unfalsifiable idea is belief, not a hypothesis.
2. ❌ Leading interviews ("would you like X?") instead of past behavior questions.
   * **Instead:** Ask JTBD questions: "Tell me about the last time…" to get facts, not future opinions.
   * **Why:** People are polite about the future and honest about the past.
3. ❌ Three "sounds interesting" replies equal "there is demand".
   * **Instead:** Collect a proper sample (>= 8–10 target interviews or >= 30 survey responses) before concluding.
   * **Why:** Random compliments are politeness, not a signal.
4. ❌ Treating "MVP" as an unfinished product without a goal.
   * **Instead:** Define a minimal end-to-end path, continue/pivot/kill criteria, and a feedback channel.
   * **Why:** Unfinished code without measurement is a bad product, not an experiment.
5. ❌ Writing the hypothesis after the fact ("we knew it all along").
   * **Instead:** Record the hypothesis in `HYPOTHESIS.md` before running the experiment.
6. ❌ A big launch instead of a cheap test.
   * **Instead:** Run a fake door, waitlist, or concierge test first. Write code only after a signal appears.

**Law of the skill:** The cheaper the experiment, the higher the value of the answer.

---

## 🧭 Protocol (6 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **One-line idea** + desired outcome (for whom, what pain, what shift) | — |
| 2 | **Hypothesis card** before experiment: "If \<segment\> suffers \<pain\>, \<solution\> removes it; we test via \<experiment\>; criterion: \<number in timeframe\>" | [templates/hypothesis.md](templates/hypothesis.md) |
| 3 | **Customer development:** 8–10 JTBD interviews, affinity synthesis, and quotes | [references/01-customer-development.md](references/01-customer-development.md) |
| 4 | **Value proposition card:** segment, pain, gain, alternative, proof | [references/02-value-proposition.md](references/02-value-proposition.md) |
| 5 | **Demand experiment:** fake door, waitlist, concierge, smoke landing, or survey >= 30; set kill/pivot/continue upfront | [references/03-demand-experiments.md](references/03-demand-experiments.md) |
| 6 | **MVP definition:** minimal end-to-end path, criteria, handoff to `intent-pipeline` (spec "## MVP", slice 01 = MVP) | [references/04-mvp-definition.md](references/04-mvp-definition.md) |

Artifact: `docs/plans/<slug>/HYPOTHESIS.md` (inside the plan folder, next to PASSPORT/BRIEF/SPEC).

---

## 🤝 Related Skills

* `discovery-scout` — facts before the hypothesis (market, alternatives, prices); `hypothesis-forge` — testing the hypothesis on real people.
* `grill-me` — continue/pivot decision after signals; interviews the owner, not customers.
* `persuade-landing` — smoke landing page for the experiment (fake door or waitlist).
* `intent-pipeline` — after "continue": spec gets "## MVP", slice 01 becomes MVP; measurement runs at stage 6.
* `prompt-compiler` — compiles the build prompt once the hypothesis is confirmed.

## Example

`examples/bakery-subscription.md` — a fictional home bakery subscription from "mom likes the idea" to a fake door test and MVP criteria.
