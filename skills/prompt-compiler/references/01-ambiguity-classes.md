# 01. Ambiguity Classes

Module goal: break any raw request into eight ambiguity classes. For each class, decide if it is closed by facts, requires a question, or becomes an assumption.

Default rule: **ask if the answer changes scope, architecture, data, or money; otherwise record a marked assumption.**

---

## Class 1. Goal

**Class question:** what counts as success, and what happens if we do nothing?

Symptoms in raw request: "build X" with no words about outcome; verb without criterion ("improve", "optimize", "pretty").

* Ask if you cannot choose a solution without the answer (redesign or copy?).
* Example question: "What should change for the user after this?"
* If the answer is obvious from context — record an assumption: `"[ASSUMPTION: goal is lead conversion — confirm]"`.

## Class 2. Audience and User

**Class question:** who is this for, and what state is that audience in?

Symptoms: no mention of the user; audience named by role but not by tasks.

* Ask if tone, density, language, and structure depend on the audience.
* Example: "Who will use it: an operator 8 hours a day or a one-time visitor?"

## Class 3. Scope

**Class question:** what is in scope, and what is explicitly out of scope?

Symptoms: open verb without boundaries ("build a service"); no list of non-goals.

* Ask if scope is open and creep risk is high.
* Always include an "Out of Scope" list in the prompt.
* Example: "Landing page only, or also an admin panel and database?"

## Class 4. Context and Product Physics

**Class question:** what product, market, business constraints, and domain laws apply?

Symptoms: industry terms without details; missing industry constraints (e.g., healthcare → data caution).

* Read the project and brief first; the project often has the answers.
* Ask about industry constraints and load-bearing facts (seasonality, regulation).

## Class 5. Constraints

**Class question:** stack, environment, data, timeline, budget, integrations, what must not be touched?

Symptoms: request without stack; no mention of what cannot change.

* Stack is visible from `package.json` and the repo — do not ask about it.
* Ask about load-bearing constraints: deadlines, integrations, legal limits, do-not-touch files.
* Example: "Which systems must not be touched? Where should this deploy?"

## Class 6. Output Format

**Class question:** what does the agent deliver, and in what form?

Symptoms: unclear whether it is a PR, a report, or a working file; unclear what the human does next.

* Ask if the format is not obvious from the task type.
* Example: "Deliver a PR with a branch, a single HTML file, or a report with recommendations?"

## Class 7. Quality Bar

**Class question:** how do we know it is done well, and what do we benchmark against?

Symptoms: "high quality", "pretty", "fast"; no references.

* Ask for references and anti-references ("like theirs, but not like theirs").
* Record measurable markers: metrics, collection skill checklists, examples.

## Class 8. Risks and Irreversibility

**Class question:** what must not break, and what cannot be rolled back?

Symptoms: task involves data, payments, prod, migrations; "above all, don't touch X".

* Always ask if the task touches data or prod.
* Put irreversible actions into "Agent Prohibitions" with an explicit ban.

---

## 🧭 "Ask or Assume" Matrix

| Answer affects | Action |
| :--- | :--- |
| Scope, architecture, data storage, money | **Ask (blocking)** |
| Tone, color, font, secondary copy | Marked assumption |
| Naming and formatting inside code | Assumption without question |
| What the agent must NOT touch | Ask if not specified |
| Quality criteria | Always record measurably |

## ⛔ Question Stop Condition

* No blocking questions remain, or the owner said "enough, proceed".
* At most 4 questions per round; at most 2 rounds in a row without an intermediate draft.
* After each answer, update the prompt draft silently; show only the new delta.
