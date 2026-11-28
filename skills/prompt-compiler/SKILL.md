---
name: prompt-compiler
version: 1.0.0
description: >-
  Skill for turning a raw request into a detailed battle-ready prompt for an
  agent. Expands a vague task (for example, "build a website") into a structured
  prompt: role, context, goal, scope, requirements, constraints, assumptions,
  measurable acceptance criteria, output format, and verification plan. Resolves
  missing facts via questions (at most 4 per round) or marks explicit
  assumptions. Activates on: expand prompt, clarify task for agent, write spec
  from raw request, turn idea into prompt, write implementation prompt.
---

# Prompt Compiler: From Raw Request to Battle-Ready Prompt

This skill answers: **Is the prompt detailed enough for an agent to build it right on the first try without guessing?** It does not write code, build UIs, or make decisions for the owner. It turns a loose phrase into an exact contract. It defines what to do, for whom, within what boundaries, and how to verify the result.

**Skill law:** an agent is not a telepath. Every missing fact is a marked assumption, a question to the user, or a risk in the report. There is no third option.

**Boundary with peers:** deep interviews ("dig up an idea from scratch") belong to `grill-me`, which outputs decisions to `BRIEF.md`. Full orchestration from idea to release belongs to `intent-pipeline`. Prompt Compiler does something else. In 1–2 minutes it compiles ONE battle-ready prompt for a concrete task and hands it to the executing agent.

---

## 🏛️ 6 Laws of Compilation

1. **Zero-guesswork law.** A battle-ready prompt leaves no room for interpretation: every material fact is stated, marked `[ASSUMPTION: ...]`, or asked as a question.
2. **Explicit acceptance criteria law.** Criteria are defined before work starts and are verifiable: command, number, UI state, checklist. "Make it good" is not a criterion.
3. **Questions-before-work law.** If an agent cannot proceed without an answer, ask first (at most 4 per round), then execute. Guessing after a question is cheaper than reworking after delivery.
4. **Decision separation law.** The agent proposes and recommends; the human decides. The compiler never inserts unapproved decisions as "thus".
5. **Single-task law.** A battle-ready prompt describes one goal. Everything adjacent goes into "Out of Scope" or a separate prompt.
6. **Verifiability law.** Every compiled prompt includes a "How to Verify the Result" section that the executing agent can run literally.

---

## 🚫 Anti-Manifesto (What the Skill Forbids)

1. ❌ Inventing facts: budget, deadlines, brandbook, stack, "of course they want X".
   * **Instead:** Ask (if blocking) or mark `[ASSUMPTION: X — confirm]` with a recommendation.
   * **Why:** An invented fact sends all work down the wrong path and costs more than any question.
2. ❌ "Huge prompt" without structure: 200 lines of free text without sections.
   * **Instead:** The 12-section canonical template from `templates/compiled-prompt.md`.
   * **Why:** Prompt structure is an index for the agent: what to read first, what to check, where to stop.
3. ❌ A 20-question interview when context already sits in the project.
   * **Instead:** Read `docs/plans/`, `BRIEF.md`, `README.md`, and manifests first. Ask only what is missing.
   * **Why:** Repeat questions annoy the user and signal that the agent does not read the project.
4. ❌ Acceptance criteria like "high quality and pretty".
   * **Instead:** Measurable checks: terminal command, 3 UI states, 4.5:1 contrast, LCP < 2.5s.
   * **Why:** An unmeasurable criterion can neither be executed nor verified at handoff.
5. ❌ One task plus ten "and while you're at it" items in one prompt.
   * **Instead:** One goal in "Goal". Everything else goes into "Out of Scope" or a separate prompt.
   * **Why:** A prompt with a blurry goal produces a diff that "did everything and nothing".
6. ❌ Compiling without a final structure self-check.
   * **Instead:** Run `lint-prompt.mjs`; it catches empty sections and forgotten placeholders.
   * **Why:** An empty section in a battle-ready prompt is a hidden hole that the executor will fill with guesswork.

---

## 🧭 Skill Navigator

| Task | Resource |
| :--- | :--- |
| Parse raw request: 8 ambiguity classes and what to do | [01-ambiguity-classes.md](references/01-ambiguity-classes.md) |
| Assemble prompt: anatomy of 12 sections and bad vs good example | [02-prompt-anatomy.md](references/02-prompt-anatomy.md) |
| Ask questions: protocol, forks, handling "don't know" answers | [03-questioning-protocol.md](references/03-questioning-protocol.md) |
| Canonical compiled prompt template | [templates/compiled-prompt.md](templates/compiled-prompt.md) |
| Compiled prompt linter (required sections, empties) | [scripts/lint-prompt.mjs](scripts/lint-prompt.mjs) |
| Full worked example: "build a website" → battle-ready prompt | [examples/coffee-landing.md](examples/coffee-landing.md) |

---

## ⚡ Compilation Protocol (8 Steps)

```bash
# Step 7: check the compiled prompt before handing it to the agent
node skills/prompt-compiler/scripts/lint-prompt.mjs compiled-prompt.md
node skills/prompt-compiler/scripts/lint-prompt.mjs compiled-prompt.md --json
```

1. **Write down facts verbatim.** List what the user actually said. No interpretation or invention.
2. **Run through the 8 ambiguity classes** from [01-ambiguity-classes.md](references/01-ambiguity-classes.md). For each class: closed by facts / needs questions / recorded as assumption.
3. **Read the project.** Existing decisions (`BRIEF.md`, `docs/plans/`, `README.md`, `package.json`, configs) answer questions. Do not ask what is already decided.
4. **Ask blocking questions.** At most 4 per round, formatted as forks with a recommendation (see [03-questioning-protocol.md](references/03-questioning-protocol.md)). For deep strategic forks, switch to `grill-me`.
5. **Compile from the template.** [templates/compiled-prompt.md](templates/compiled-prompt.md): 12 sections, every section required. Mark assumptions with `[ASSUMPTION: ... — confirm]`.
6. **Show the decision draft.** In one paragraph: "Doing A because B; not touching C; delivering as D." Get "yes" or edits before execution.
7. **Run the linter.** It fails on empty sections, forgotten placeholders, and missing measurable acceptance criteria.
8. **Hand off.** The executing agent runs the prompt, or the user pastes it into their session. Web tasks go to `web-ultimate-builder`, end-to-end flow goes to `intent-pipeline`.

---

## 🤝 Links to Other Skills

* `grill-me` — deep interview before strategic forks; `prompt-compiler` takes its output as "facts" and does not re-ask.
* `intent-pipeline` — the compiled prompt closes the decision-locking stage; the pipeline tracks onward, `prompt-compiler` does not.
* `web-ultimate-builder` — executes web prompts: the executor gets context, scope, and acceptance criteria from compilation.
* `persuade-landing` / `operate-app` / `backend-craft` — receive a prompt where audience, data, and contract questions are already resolved.
* `code-janitor` — a "clean up the codebase" goal compiles into a prompt with scope and R-levels; `code-janitor` executes it.
* `skill-forge` — `validate.mjs` catches broken links and stubs in new prompt artifacts of the collection.

---

## 🚦 Result Readiness Criteria

The skill delivers the prompt only after self-checking:

1. Is every material statement a fact, a marked assumption, or a question?
2. Are acceptance criteria measurable without verbal explanations?
3. Does the "Out of Scope" section explicitly close adjacent wishes?
4. Does the linter pass with zero errors?
5. Is the "How to Verify the Result" section literally executable by the executing agent?
6. Did the user confirm the decision draft before work started?
