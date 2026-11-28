# 03. Questioning Protocol

Module goal: gather missing context with the fewest questions. A question is a tool, not a ritual.

Difference from `grill-me`: `grill-me` runs deep strategic interviews (decision tree, dozens of questions, `BRIEF.md`). Prompt Compiler asks targeted questions during compilation and delegates to `grill-me` when forks exceed what fits in one message.

---

## When to Ask at All

Ask only if all three conditions hold:

1. Without an answer, the default choice materially changes the outcome (scope, data, money, irreversible actions).
2. The answer cannot be found in the project (`docs/`, `BRIEF.md`, configs, `package.json`, git history).
3. The cost of a wrong guess exceeds the cost of one question.

If any condition fails — proceed with a marked assumption and show it in the draft.

---

## Question Format

Every question is a fork with options and an agent recommendation:

> **Question 2/4. Where do we store form submissions?**
> A) In Supabase table `leads` (recommended: already exists, RLS enabled, zero new integrations)
> B) Via SMTP email (faster, but form emails will not appear in analytics)
> C) In a Telegram bot (requires waiting for owner credentials)
> Reply with a letter or "do A".

Format rules:

* At most 4 questions at once. Keep "Question k/N" numbering.
* 2–4 options, each with one line of consequences.
* The recommendation must state a brief reason, not "I think so".
* A question must close with one short answer, not an essay.

---

## If the User Does Not Know

1. Explain options plainly: one sentence per option, no jargon.
2. Offer a safe default: "Then pick A — it is reversible and breaks nothing."
3. Record the choice with a marker: `[ASSUMPTION: lead storage — Supabase, per agent recommendation — confirm]`.
4. If the question is irreversible and the user cannot decide — it belongs in `grill-me`; pause compilation and suggest an interview.

---

## Question Budget

* 1 round = up to 4 questions; a second round is allowed only after showing the prompt draft.
* A third round is forbidden: remaining doubts go into marked assumptions.
* Final decision confirmation is always a yes/no question: "Doing A, B, C. Not touching D. Delivering E. Confirm?"

---

## Pre-Execution Decision Draft Format

```
Here is how I understand the task:
* Doing: <1–2 sentences>
* Why: <one line>
* Not touching: <explicit prohibitions>
* Delivering: <artifact>
* Assumptions: <markers>
Confirm?
```

Get an answer before handing the prompt to the executing agent. On edits, update sections surgically; do not rebuild the whole document.

---

## Question Anti-Patterns

1. ❌ Asking what is already in the project. Fix: reading pass first, questions second.
2. ❌ "What do you want?" without options. Fix: always give an A/B/C fork with a recommendation.
3. ❌ Two questions in one sentence. Fix: one question — one choice.
4. ❌ Questions about taste instead of decisions. Fix: taste is an assumption, not a question.
5. ❌ Ten questions in a wall of text. Fix: round of 4, pause, draft.
