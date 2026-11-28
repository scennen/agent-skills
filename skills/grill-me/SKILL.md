---
name: grill-me
version: 1.1.0
description: >-
  Runs a structured adversarial interview to turn vague product ideas into
  explicit decisions. Advances round by round along a dependency decision tree,
  presenting 2-4 ready frontier questions with concrete options and a
  recommended choice. Looks up facts autonomously while reserving every product
  decision for the user. Trigger on: grill me, interview me on this idea,
  stress-test my plan, surface hidden assumptions.
---

# Grill Me: Interview to Complete Decisions

This skill answers one question: **Is the idea fully decided, or does it hide unexamined gaps?**

It writes no code and builds no UI. It keeps you as decision owner until every silent assumption disappears.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Answering your own interview question.
   * **Instead:** State a recommendation and wait explicitly for the user's choice.
   * **Why:** Deciding on behalf of the user breaks product ownership and hides risk.

2. ❌ Accepting passive nods ("yes, agreed, looks fine").
   * **Instead:** Present explicit trade-offs and challenge weak assumptions.
   * **Why:** Rubber-stamped answers turn `BRIEF.md` into agent guesswork.

3. ❌ Asking forty single questions one by one.
   * **Instead:** Deliver rounds of 2–4 questions that share a ready decision frontier.
   * **Why:** One-at-a-time interrogation drags out sessions and exhausts the user.

4. ❌ Asking a question whose prerequisite remains undecided.
   * **Instead:** Resolve parent branches first, then expand dependent child branches.
   * **Why:** Unresolved prerequisites force premature, contradictory guesses.

5. ❌ Jumping straight from the interview into code generation.
   * **Instead:** Write `BRIEF.md` and hand off execution to `intent-pipeline`.
   * **Why:** A brief is a decision contract, not an instruction to code immediately.

**Skill Law:** Output quality depends on decision clarity, not question count.

---

## ⚡ Interview Profiles: Quick vs Standard vs Full

Adapt interview depth to task scope and risk:

| Profile | When to Use | Mandatory Gates |
| :--- | :--- | :--- |
| `quick` | Small targeted edit or single component | 1 round of `grill-me` (4 questions), `verify:static` |
| `standard` | New page or isolated feature | Pipeline Gates 1 and 3, full `verify` |
| `full` | Greenfield product, SaaS, or service | All 7 stages, `verify`, `security-audit` |

`BRIEF.md` frontmatter template:

```markdown
---
profile: standard        # quick | standard | full
status: draft            # draft | approved
approved: ""             # exact quote of user approval
---
```

---

## 🧭 Mechanics: Decision Tree, Frontier, and Rounds

1. **Build a decision tree.** Map the concept so every parent choice branches into dependent choices.
2. **Collect the frontier.** Pick only questions whose prerequisites are already decided. Defer dependent questions to the next round.
3. **Deliver a round.** Send the full frontier batch using the template below and wait for replies.
4. **Advance the frontier.** Resolved answers unlock dependent branches. Rebuild the frontier and issue the next round.

Round format:

```
❓ **Q1 — <title>**: <question. Options a) b) c) if applicable>

➡️ <recommendation + one-sentence rationale>

---

❓ **Q2 — <title>**: <question>

➡️ <recommendation>
```

Phrase each question so `"yes"` accepts your recommendation. Users can reply compactly: `"1 yes, 2 option b, 3 no because..."`.

---

## 🎓 Handling "I Don't Know"

Uncertainty is a valid answer, never an error. Apply one of three escalations:

| User Reply | Agent Action |
| :--- | :--- |
| "I don't know" | Accept it as a valid state. Record the default under `## Assumptions (to confirm)` in `BRIEF.md`. |
| "Explain that" | Explain the term in two plain sentences, then re-ask the question. |
| "Too complex" | Split the question into two simpler choices. Never force jargon. |

Always justify every `➡️` recommendation using codebase facts or an explicit named assumption.

---

## 📊 Mandatory "Evidence" Round

Run an explicit evidence round to gather verified facts such as clients, metrics, case studies, quotes, and deadlines:

1. **Ask directly for proof:** "Which real customers, testimonials, metrics, or case studies are already verified?"
2. **If the answer is no:** Exclude metrics blocks and testimonials from any landing page.
3. **If data is pending:** Record `[CLARIFY: <metric>]` (compatible with `[УТОЧНИТЬ: <metric>]` in Russian briefs) and add a report item.
4. **Never fabricate numbers:** Never invent metrics such as `"+40% conversion"` or `"5,000 customers"`.

---

## 🔎 Facts vs Decisions

Keep fact gathering separate from product decisions:

1. **Facts belong to the agent.** If reading files, inspecting tables, or searching answers a question, look it up yourself.
2. **Decisions belong to the user.** Hand every product choice to the user and wait. Answering for the user breaks this skill.

---

## 🎬 Unresolvable Questions → Throwaway Prototype

Some questions resist verbal discussion, such as layout density or visual hierarchy. Follow this sequence:

1. Stop rephrasing the same question a third time.
2. Build one throwaway HTML/CSS prototype or draft form showing options side by side. Skip polish and persistence.
3. Present it so the user can reply in one line: `"option two"`.
4. Record the chosen option in the decision tree and resume the frontier.

---

## 🏁 Ending the Session

Once the frontier empties, close the session cleanly:

1. Print a summary listing every resolved decision in one line with its rationale.
2. Ask explicitly for confirmation: "Do we share the same understanding?"
3. Stop after confirmation. Let the user decide whether `intent-pipeline` turns the brief into specs and tickets.

A hundred focused questions can be healthy. A session of blind nods is broken.

---

## 📏 Signs of a Productive Session

1. The user rejected or modified at least one recommendation.
2. Late rounds surfaced questions impossible to ask in round one.
3. The session uncovered an implicit assumption that the user had not noticed.
4. You can explain every recorded choice clearly to a newcomer.

---

## 🛡️ Pre-Build Pre-Mortem Check

Before building a new product or landing page, test five product risks:

1. **Demand and pain:** Does a real buyer have this urgent problem right now?
2. **Positioning:** Will a target customer grasp the core benefit in one sentence?
3. **Trust and access:** Will users share their data, integrate tools, or switch workflows?
4. **Retention:** Why will a user return for a second and tenth session?
5. **What to delay:** Name the riskiest assumption and the smallest scope you can defer until validation.

---

## 🤝 Related Skills

* `intent-pipeline` — consumes the confirmed brief to produce `SPEC.md` and `TICKETS.md`.
* `security-audit` — injects release-gate security questions into production project trees.
