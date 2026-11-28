---
name: discovery-scout
version: 1.0.0
description: >-
  Pre-interview discovery skill: answers "what are we building and for whom"
  while it is still cheap to change course. Builds a research card (audience,
  alternatives, pricing benchmarks, demand risks) into DISCOVERY.md, checks
  6 viability signals, and outputs a clear verdict (skip / pivot / dig deeper).
  Delegates decisions to grill-me and compiles prompts via prompt-compiler.
  Activates on: "research this idea", "what do users think", "should we build X",
  "competitor analysis", "market pivot", "discovery".
---

# Discovery Scout: Think While It Is Cheap

This skill answers one question: **should we build this, and if so, what exactly?** It does not write code or run user interviews. It gathers facts before the agent jumps into building.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ Inventing an "audience" and "market" with zero facts.
   * **Instead:** tag every claim as FACT (with source) or ASSUMPTION (needs verification).
2. ❌ Complimenting the idea instead of trying to disprove it.
   * **Instead:** look for reasons NOT to build first. Proceed only when disproof fails.
3. ❌ Writing a ten-page essay instead of one card.
   * **Instead:** keep `DISCOVERY.md` ≤ 1 screen with a one-line verdict.
4. ❌ Turning discovery into a multi-week blocker.
   * **Instead:** cap at 1–2 days. Tag open items as assumptions and move to `grill-me`.

**The Law of the Skill:** a cheap "do not build" today beats an expensive "we built the wrong thing" after launch.

---

## 🧭 Protocol (5 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **One-line idea** + what counts as success (metric from brief, if any) | — |
| 2 | **Gather facts:** audience, alternatives (competitors, workarounds, "do nothing"), pricing benchmarks, channels | [references/01-research-card.md](references/01-research-card.md) |
| 3 | **6 viability signals:** pain, frequency, willingness to pay/switch, channel reach, market window, ability to build | [references/02-viable-idea-signals.md](references/02-viable-idea-signals.md) |
| 4 | **Verdict:** skip / pivot (what changes) / dig deeper (what to verify) | [templates/discovery.md](templates/discovery.md) |
| 5 | **Handoff:** to `grill-me` (human decisions) or `prompt-compiler` (pipeline build) | — |

---

## 📄 DISCOVERY.md (Canonical Output)

Idea · Sourced Facts · Assumptions · 6 Signals (+/−) · Alternatives · One-Line Verdict · Next Step. Template: [templates/discovery.md](templates/discovery.md).

## 🤝 Related Skills

* `grill-me` — next stage after "build/pivot": turns facts into questions for the human.
* `prompt-compiler` — compiles the request if building proceeds.
* `intent-pipeline` — `DISCOVERY.md` goes into `docs/plans/<slug>/` as stage 1 input; this skill does NOT replace stages.
* `design-intelligence` / `persuade-landing` — run after a "build" verdict, never before.
