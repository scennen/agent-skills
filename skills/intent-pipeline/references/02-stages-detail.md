# Stages 0–6: Full Text with Templates

Canonical stage descriptions. See [SKILL.md](../SKILL.md) for the short map, and [01-rhythm.md](01-rhythm.md) for rhythm (Day 2 · MVP · LEDGER).

---

## ⚙️ Stage 0: Project Passport and Route

This stage answers two questions. First: **how the repository is structured and what stage it is at**. Second: **where and in which mode to proceed**.

1. Run the repository passport:

   ```bash
   node skills/intent-pipeline/scripts/passport.mjs .
   node skills/intent-pipeline/scripts/passport.mjs . --json      # machine-readable report
   ```

   The analysis collects signals from all levels: git (commits, age, contributors, tags, dirty tree) and stack/CI (package.json, frameworks, workflows, Docker, migrations). It also checks process artifacts (`docs/plans/`, README, CHANGELOG) and code state (source and test counts).

2. Read the verdict:
   * Identity: `web-app` / `backend-api` / `library` / `docs` / `unknown` + stack.
   * Scope: `landing` (no backend, DB, or payments detected) or `application` — scope determines the cost of an error.
   * Mode: `greenfield` (from scratch — gradual slices with a stop after each) or `brownfield` (project already exists — reconnaissance, questions when unclear, existing code style).
   * Stage: `empty` → `idea` → `prototype` → `mvp` → `production` → `brownfield` (prod signals: tags, CHANGELOG, CI, tests, migrations, payments).
   * R2 zones: payments, DB schema, authentication, deployment — confirmation gates apply here.
   * Recommendation: profile (`quick|standard|full|slice`) and autonomy (`none|restricted|guarded|greencard`).

3. Blocking gates (auto-mode forbidden, exit 1):
   * repository is not under version control;
   * repository is unrecognized (no sources and no manifest);
   * prod signals without tests and CI — restore the safety net first.

   Soft adaptation (profile recommendation) always runs; a hard stop triggers only on dangerous signal combinations.

4. Record the passport as a stage artifact:

   ```bash
   node skills/intent-pipeline/scripts/gate.mjs 0 docs/plans/<slug>   # writes PASSPORT.md and checks the gate
   ```

5. Get a one-line idea title from the user. The skill does not invent a slug silently: it shows the slug and asks.
6. Create `docs/plans/<slug>/`.
7. If the user says "too much work" — split it into chunks and run the pipeline on each chunk separately. The pipeline handles one chunk.

## ⚙️ Stage 1: Interview

Invoke the `grill-me` skill and run the interview by its protocol. Use its decision tree, frontier, recommended rounds, agent facts, and human decisions.

Stage output is `BRIEF.md`. Template:

```markdown
# Brief: <one-line idea>

## Goal
What the user wants to achieve. Two to three sentences in the user's words.

## Decisions
| ID | Decision | Option | Why |
| :--- | :--- | :--- | :--- |
| D-01 | <branch name> | <chosen option> | <reason from answer> |

## Audience
Who uses the result and what they already know.

## Boundaries
What is out of scope. List of areas marked "no".

## Knowledge Risks
What is marked "don't know" and triggered a prototype.
```

**Stage gate:** the user confirmed the brief in words. Silence and nods do not open the gate.

## ⚙️ Stage 2: Prototype the Unresolvable

Triggers if the brief has a "Knowledge Risks" section or a question cannot be resolved by talking.

**First — applicability filter:**
* Question about visible UI → throwaway HTML (as below).
* Question not about UI (API contract, architecture decision, copy) → **PROTO-contract**: one markdown file with 2–3 solution options side by side and state output. The user picks an option, and the choice goes into the brief.
* Prototype not applicable at all (pure backend fix, migration) → `PROTO-SKIPPED.md` with one line: "Prototype not applicable: <reason>". An empty or invented prototype is worse than skipping.

1. Build one throwaway artifact per question: options side by side, switcher, state output. Polish is forbidden.
2. Save as `docs/plans/<slug>/PROTO-<topic>.html` (or `PROTO-<topic>.md` / `PROTO-SKIPPED.md`).
3. Show the file to the user and get a one-line answer.
4. Write the decision into the brief under "Decisions". The prototype carries no code into the spec: only the chosen option.

## ⚙️ Stage 3: Spec

No interview. Synthesize the brief and prototype answers into `SPEC.md`:

```markdown
# Spec: <one-line idea>

## MVP
For whom: <segment> · Included: <minimal end-to-end path> · NOT included: <deliberate exclusions> · Criteria: continue <…> / pivot <…> / kill <…>

## Problem
User problem from the user's perspective.

## Solution
Solution from the user's perspective. No file paths and no code.

## Stories
1. As a <role>, I want <capability>, so that <benefit>.

## Implementation Decisions
Implementation decisions from the brief: modules, interfaces, schemas, contracts.

## Boundaries
What is out of scope.

## Checks
What counts as a done slice: demo result, criteria.
```

**Alignment rule:** spec numbers match brief numbers. Every boundary from the brief is covered by a story or an explicit exclusion.

**Doubt Gate (Stage 3):** before locking the spec, every architectural decision passes "Doubt" — **[04-doubt-gate.md](04-doubt-gate.md)**. A fresh mind tries to disprove the decision. On `wounded`/`dead`, return to `grill-me` before signing the spec.

## ⚙️ Stage 4: Slice Plan

Break the spec into vertical slices. Slice rules:

1. A slice cuts through all layers: data, logic, UI, verification. Slice 01 for a "live launch" goal is the MVP: minimal end-to-end path for a real user (see [01-rhythm.md](01-rhythm.md) ("MVP in the Pipeline")).
2. A closed slice is demoable in the browser or verifiable by a command on its own.
3. Slice size is one fresh agent session.
4. Each slice lists its blockers. A slice with no blockers starts immediately.
5. Broad mechanical changes follow the "expand-migrate-contract" pattern.

Output is `TICKETS.md`, one section per slice:

```markdown
# Plan: <idea>

## Slice 01: <title>
**What it does:** demo result from the user's perspective.
**Blockers:** none (start immediately).
**Accept if:**
- [ ] criterion 1
- [ ] criterion 2

## Slice 02: <title>
**What it does:** ...
**Blockers:** Slice 01.
```

Show the user the list: number, title, blockers, result. Ask: Is the slice size right? Are blockers right? Merge or split? After confirmation, slices are accepted.

## ⚙️ Stage 5: Build

Work the slice frontier: pick a slice with no blockers.

1. Before the first slice, bring in peers: `frontend-craft` holds the code bar, `motion-tactile` handles motion, `design-intelligence` handles style, `persuade-landing` handles copy. Run `security-audit` with its 3-question applicability filter first (auth/PII/secrets? money/keys/migrations? public input?). If all are "no", an "applicability: PASS" checklist suffices.
2. One slice = one build session. After the slice, run project checks (npm test, validators, build) and check off criteria in `TICKETS.md`. Append an entry to `LEDGER.md` and in greenfield wait for "ok".
3. Failed criterion → fix in the same session. Do not carry a broken slice forward.
4. Finale: all slices closed → whole-system self-check and plan report.

**Doubt Gate (Stage 5):** before an irreversible slice step (migration, public contract, dependency choice) — a short "Doubt" ([04-doubt-gate.md](04-doubt-gate.md)).

**Honest build rule:** if a new decision surfaces mid-slice — stop. Return to the interview on one branch: one question with a recommendation, one answer, write it into the brief and spec.

## ⚙️ Stage 6: Measure

Triggers after Stage 5 finishes. Metrics are set in `SPEC.md` at Stage 3 — Stage 6 verifies them with facts.

1. Take the "Checks" section from `SPEC.md`. Compare every criterion against real product behavior.
2. Assign or confirm the event dictionary in `object_action` notation (examples: `page_view`, `form_submit`) — rules and format in [object-action.md](object-action.md). Every event must be trackable via analytics.
3. Record baseline metrics: conversion, retention, time to first action — depending on the brief's goal.
4. Write the results into `TICKETS.md` as a new section:

```markdown
## Measurement: <idea>
**Success metrics:** from SPEC.md, "Checks" section.
**Event dictionary:** object_action — list.
**Baseline values:** recorded after the first week.
**Next step:** /distill if conversion is below target, /bolder if engagement is low.
```

5. If metrics miss the brief's goal — do not open a new pipeline right away. Return one metric to `grill-me` as a new idea: "what exactly is not working?"

**Stage law:** the pipeline does not end with a release. It ends with a data-driven decision.

---
