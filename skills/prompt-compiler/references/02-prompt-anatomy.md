# 02. Battle-Ready Prompt Anatomy

Module goal: show how a detailed prompt is structured so an agent executes it without guessing. Each of the 12 template sections solves a specific job; skipping a section creates a hidden hole.

---

## 12 Sections and Their Purpose

| # | Section | Purpose | Weak Section Test |
| :- | :--- | :--- | :--- |
| 1 | Executor Role | Which expert performs the work | "You are a helpful assistant" without specialization |
| 2 | Project Context | What the agent must know about product and environment | Zero mention of the product |
| 3 | Goal | One sentence describing the outcome | Two verbs, two outcomes |
| 4 | Audience | Who it is built for | "For everyone" |
| 5 | Scope | What is included and excluded | No "Out of Scope" section |
| 6 | Requirements | Functional and non-functional | "Make it convenient" without details |
| 7 | Constraints | Stack, environment, timeline, do-not-touch | Contradicts the project's stack |
| 8 | Assumptions | Marked compensations for missing facts | Assumptions without markers or "confirm" |
| 9 | Acceptance Criteria | Measurable delivery checks | "So people like it" |
| 10 | Output Format | Artifact delivered at the end | Unclear if it is a PR or a file |
| 11 | How to Verify the Result | Literal sequence of commands and checks | "Check that everything works" |
| 12 | Agent Prohibitions | Explicit bans and stop conditions | Zero prohibitions |

---

## Breakdown: Bad vs Good Prompt

**Raw user request:** "build a website"

**Bad prompt (do not compile like this):**

> Build a pretty website for a coffee shop with a menu and contacts. Make it high quality and modern so people like it.

What is broken: no goal, no audience, no scope, no stack, no criteria. The word "quality" is untestable: the agent chooses everything itself and guesses half of it.

**Good prompt (excerpt from full version in `examples/coffee-landing.md`):**

> You are a frontend engineer and design engineer. Context: coffee shop "Severnaya" in Yekaterinburg, single-page landing site for initial customer acquisition. Goal: a page that guides the visitor to the "Book a Table" form submission. Audience: city residents aged 25–40 on mobile. Scope: one page (hero, 6-item menu with prices, 3-photo gallery, map, 4-field booking form); out of scope: online payments, admin panel, blog. Stack: static HTML + Tailwind (see `starters/static-starter`). Requirements: 4.5:1 contrast, 44x44 touch targets, LCP < 2.5s, all 4 form states. Acceptance criteria: `npm run verify` passes with zero errors, form submits to test webhook and shows Success/Error. Verification: open `index.html` in browser, submit form, verify menu prices match footer. Agent prohibitions: do not add payments, do not invent addresses, do not use stock photos without a license.

Every "gap" in the raw request is closed by a question or an assumption marker. "Severnaya" and Yekaterinburg come from the user. Menu prices are `[ASSUMPTION: menu prices from docs/menu.md; if missing, ask owner]`.

---

## 🚩 Signs of a Weak Compiled Prompt

* Any word without testable meaning: "modern", "convenient", "pretty", "high quality" without a concrete marker.
* Empty "Agent Prohibitions" section — the agent does not know where to stop.
* Criteria phrased from the executor ("I tried hard") instead of the outcome ("command passes").
* Anything in the prompt that the user neither confirmed nor marked as an assumption.
* Prompt longer than the work: if the goal is one line and the prompt is 300 lines, scope was not isolated.

## 📏 Proportions of a Good Prompt

* "Goal" and "Acceptance Criteria" are the shortest and most important sections.
* "Context" and "Scope" carry most of the information.
* "Assumptions" is the only legitimate source of "invented" details; everything else must be a fact or a question.
