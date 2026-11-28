---
name: intent-pipeline
version: 1.2.0
description: >-
  Executes a seven-stage specification pipeline (stages 0-6) from raw concept
  to verified delivery: routing, grill-me brief, throwaway prototypes,
  user-story spec, vertical slices, build orchestration, and post-launch
  measurement. Persists BRIEF.md, SPEC.md, TICKETS.md, and PROTO-*.html under
  docs/plans/<slug>/ and gates progress via gate.mjs. Trigger on: follow the
  pipeline, plan before coding, split into vertical slices.
---

# Intent Pipeline: From Rough Idea to Verified Delivery

This skill answers one question: **Does implementation follow explicit decisions or silent guesses?**

It does not replace specialist build skills. It enforces sequence: interviews decide, specs lock contracts, and vertical slices drive delivery.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Starting implementation without an approved `BRIEF.md`.
   * **Instead:** Run `grill-me` first and record confirmed choices in `BRIEF.md`.
   * **Why:** Coding without a brief guarantees rework and misaligned expectations.

2. ❌ Writing a specification without a brief.
   * **Instead:** Derive `SPEC.md` strictly from an approved `BRIEF.md`.
   * **Why:** A spec without user decisions is agent guesswork in tidy formatting.

3. ❌ Shipping a vertical slice without a verifiable demo outcome.
   * **Instead:** Cut slices that cross every required layer (`Schema`, `API`, `UI`, `Verification`).
   * **Why:** Isolated horizontal layers cannot be tested end to end by users.

4. ❌ Leaving throwaway prototypes inside production code.
   * **Instead:** Discard `PROTO-*.html` as soon as it settles the open question.
   * **Why:** Throwaway prototypes exist only to answer design trade-offs.

5. ❌ Marking tickets done without passing verification gates.
   * **Instead:** Run `verify` and Craft Floor checks before closing any ticket.
   * **Why:** Unverified code accumulates silent regressions and technical debt.

**Skill Law:** Every stage outputs a file artifact that authorizes the next stage.

---

## 🏛️ End-to-End Orchestrator: Pipeline vs Builder

`intent-pipeline` owns the lifecycle from concept to measurement. `web-ultimate-builder` runs inside Stage 5 as the build executor:

| Pipeline Stage | Owner | Builder Phases |
| :--- | :--- | :--- |
| 0–4 (Route, Brief, Prototype, Spec, Plan) | `intent-pipeline` + `grill-me` | — |
| 5 Build | `web-ultimate-builder` | Phases 2–4 (Skeleton, Build, Polish) |
| 6 Measurement | `intent-pipeline` | Phase 5 (Verification), `verify` |

---

## 🎚️ Execution Profiles

Match pipeline weight to task risk. Never run seven stages to swap one button color:

| Profile | When to Use | Active Stages | Gate Checks |
| :--- | :--- | :--- | :--- |
| **`quick`** | Small edits (hero copy, color, field tweak, hover) | Stages 0 → 1 (`grill-me --quick`) → 5 (Build) | Check `BRIEF.md` and run `budget-check` |
| **`standard`** | New form, module, table, or isolated feature | Stages 0 → 1 (Brief) → 3 (Spec) → 5 (Build) → 6 (Measure) | Gates 1, 3, 5 via `scripts/gate.mjs` |
| **`full`** | Greenfield product, dashboard, or complex service | All 7 stages (0 → 1 → 2 → 3 → 4 → 5 → 6) | Full automated gate validation |
| **`slice`** | Day-2 brownfield evolution (v1.0 → v1.1) | Read context → 1–2 delta questions → `[SLICE-ID]` → Build | Fast-track check via `gate.mjs slice` |

---

## ⚡ Day-2 Mode (Brownfield Fast-Track / `slice` Profile)

When an application already runs in production, never rewrite planning docs from scratch.

### Incremental Evolution Protocol
1. **Load existing project context:** Read `SPEC.md`, `ARCHITECTURE.md`, and `design-tokens.css`. Keep existing architecture and design tokens unchanged.
2. **Run a delta interview (1–2 targeted questions):** Ask which new user story ships next. Confirm which tables, fields, or API endpoints change.
3. **Append a 4-layer slice (`[SLICE-ID]`) to `TICKETS.md`:**
   - **Layer 1: Schema / Migration** — SQL migration with `ENABLE ROW LEVEL SECURITY`.
   - **Layer 2: Backend API** — Server endpoint with Zod validation and `Idempotency-Key`.
   - **Layer 3: Frontend UI** — `operate-app` component supporting all 6 UI states.
   - **Layer 4: Verification** — Math consistency test, `live-dom-audit`, and `budget-check`.
4. **Run the automated slice gate:**
   ```bash
   node skills/intent-pipeline/scripts/gate.mjs slice docs/plans/<slug>
   ```

---

## 🚪 Executable Stage Gates (`scripts/gate.mjs`)

Verify stage gates using script exit codes rather than verbal claims:

```bash
# Verify brief approval and resolved clarification markers (Stage 1)
node skills/intent-pipeline/scripts/gate.mjs 1 docs/plans/<slug>

# Verify user stories and acceptance checkboxes (Stage 3)
node skills/intent-pipeline/scripts/gate.mjs 3 docs/plans/<slug>

# Verify ticket verification commands (Stage 4)
node skills/intent-pipeline/scripts/gate.mjs 4 docs/plans/<slug>

# Verify all ticket criteria are checked off (Stage 5)
node skills/intent-pipeline/scripts/gate.mjs 5 docs/plans/<slug>
```

---

## 🗺️ Stage Map (Stages 0–6)

| # | Stage | Input | Output | Gate |
| :--- | :--- | :--- | :--- | :--- |
| 0 | Route | User prompt | Slug and plan folder | One-line idea title |
| 1 | Interview | Idea | `BRIEF.md` | Explicit user approval quote |
| 2 | Prototype | Unresolvable options | `PROTO-*.html` | One-line option selection |
| 3 | Spec | `BRIEF.md` + prototype choices | `SPEC.md` | User spec sign-off |
| 4 | Plan | `SPEC.md` | `TICKETS.md` | Slice scope and dependency sign-off |
| 5 | Build | `TICKETS.md` | Working code | Every slice passes checks |
| 6 | Measure | Working code + `SPEC.md` | Data-backed decision | Baseline metrics recorded and next step named |

Store all planning files under `docs/plans/<slug>/`. Derive `<slug>` in kebab-case from the core concept.

---

### 🔀 Routing Modes (Stage 0)

If `docs/plans/<slug>/` and `SPEC.md` already exist, activate `FAST-SLICE` mode.

* **GREENFIELD mode (new product):** If `SPEC.md` is missing, execute stages `0 → 1 → 2 → 3 → 4 → 5 → 6` in order.
* **FAST-SLICE mode (`/slice` in an existing project):** If approved `BRIEF.md`, `SPEC.md`, and `design-tokens.css` exist, ask up to two delta questions. Append one user story to `SPEC.md` and one slice to `TICKETS.md`. Then jump straight to **Stage 5 (Build)** reusing existing tokens and components.

---

## ⚙️ Stage 0: Route

1. Confirm a one-line title from the user. Show the proposed `<slug>` and confirm before creating files.
2. Create `docs/plans/<slug>/`.
3. If the task feels too large, split it into independent scopes and run one pipeline per scope.

## ⚙️ Stage 1: Interview

Invoke `grill-me` and follow its tree, frontier, recommendation, and fact-lookup rules.

Required `BRIEF.md` format for `gate.mjs 1`:

```markdown
---
profile: standard
status: approved
approved: "Yes, approved to move to spec"
---

# Brief: <one-line idea>

## Goal
Two or three sentences in the user's own words.

## Decisions
| ID | Decision | Choice | Rationale |
| :--- | :--- | :--- | :--- |
| D-01 | <branch name> | <selected option> | <reason from user reply> |

## Audience
Who uses the product and what context they already hold.

## Non-Goals
Explicitly excluded items from the interview.

## Assumptions (to confirm)
- <default value for "I don't know" answers or link to PROTO-*.html>
```

**Stage Gate:** The user must approve the brief explicitly. Silence or vague nods never open the gate.

## ⚙️ Stage 2: Throwaway Prototype

Run Stage 2 only when open design choices cannot be settled verbally.

1. Build one throwaway HTML file per question showing variants side by side with a state readout.
2. Save it to `docs/plans/<slug>/PROTO-<topic>.html`.
3. Show it to the user and capture a one-line choice.
4. Record the selected choice inside `BRIEF.md`. Never copy prototype markup into `SPEC.md` or production code.

## ⚙️ Stage 3: Specification

Write `SPEC.md` without starting another interview. Required `### US-N` format for `gate.mjs 3`:

```markdown
# Spec: <one-line idea>

## Problem
User problem framed from the user's perspective.

## Solution
User-facing solution without file paths or implementation code.

## User Stories
### US-1: <story title>
As a <role>, I want <capability>, so that <benefit>.
- [ ] <verifiable acceptance criterion 1>
- [ ] <verifiable acceptance criterion 2>

## Implementation Decisions
Module boundaries, interfaces, database schemas, and API contracts from the brief.

## Boundaries
Explicit exclusions carried over from the brief.

## Verification
Demo target and measurable success criteria for each slice.
```

**Consistency Rule:** Spec numbers must match brief numbers. Every boundary in `BRIEF.md` maps to a story or explicit exclusion.

## ⚙️ Stage 4: Vertical Slice Plan

Split the specification into vertical slices following five rules:

1. Each slice crosses all layers: schema, logic, UI, and verification.
2. Each completed slice works independently in a browser or command test.
3. Size each slice to fit one clean agent session.
4. List explicit blockers per slice. Unblocked slices start first.
5. Execute wide structural changes using expand-migrate-contract steps.

Required `TICKETS.md` format for `gate.mjs 4` and `5`:

```markdown
# Plan: <idea>

## Tickets

### T-1: <slice title>
Verify: `npm run verify:static`
**Delivers:** user-visible demo outcome.
**Blocked by:** none (start immediately).
- [ ] criterion 1
- [ ] criterion 2

### T-2: <slice title>
Verify: `npm run verify`
**Delivers:** ...
**Blocked by:** T-1.
- [ ] criterion 1
```

Present slice IDs, titles, blockers, and outcomes to the user. Confirm slice sizes and dependencies before building.

## ⚙️ Stage 5: Build

Process the slice frontier by picking an unblocked ticket first:

1. Attach specialist skills before the first slice: `frontend-craft`, `motion-tactile`, `design-intelligence`, `persuade-landing`, `security-audit`, and `asset-pipeline`.
2. Build one slice per fresh session. Run project checks (`npm test`, validators, build) and check off completed criteria in `TICKETS.md`.
3. Fix any failed check inside the same session. Never carry broken slices forward.
4. After closing all slices, run full end-to-end verification and summarize results against the plan.

**Honest Build Rule:** If an unmade product decision surfaces mid-slice, pause coding. Run one `grill-me` branch, record the decision, and update `BRIEF.md` and `SPEC.md`.

## ⚙️ Stage 6: Measurement

Run Stage 6 after Stage 5 finishes. Define target metrics in `SPEC.md` during Stage 3, then verify them against real behavior:

1. Compare every item in `SPEC.md` `Verification` against live product behavior.
2. Define or confirm an `object_action` event vocabulary (such as `button_click`, `form_submit`, `page_view`) tracked by analytics.
3. Record baseline conversion, retention, or time-to-first-action values matching the brief goal.
4. Append the measurement log to `TICKETS.md`:

```markdown
## Measurement: <idea>
**Success metrics:** from SPEC.md Verification section.
**Event vocabulary:** object_action list.
**Baselines:** recorded after week one.
**Next action:** run /distill if conversion trails target, or /bolder if engagement is low.
```

5. If metrics miss targets, feed the underperforming metric back into `grill-me` instead of restarting a full pipeline blindly.

**Stage Law:** A pipeline ends with a data-backed decision, never merely with a deployment.

---

## 🔒 Iron Verification Law and Quality Bar

1. **Evidence before claims.** Never report `"tests pass"` or `"build succeeded"` without running a fresh command and reading its exit code.
2. **Reject weak excuses.** `"Should work"`, `"lint passed"`, or a subagent's verbal claim never prove readiness. Verify builds and diffs directly.
3. **Never lower the quality bar.** Never add `@ts-ignore`, `eslint-disable`, empty `catch {}`, or delete failing tests to pass CI.
4. **Search before coding.** Inspect existing components and utilities first. Reuse existing modules instead of writing duplicates.
5. **Surgical edits only.** Change only lines required by the active ticket, and remove unused imports created by your edits.

---

## 🤝 Related Skills

* `grill-me` — Stage 1: runs structured decision interviews.
* `design-intelligence` — Stage 5: supplies styles and OKLCH tokens.
* `persuade-landing` — Stage 5: crafts conversion copy and SEO meta.
* `motion-tactile` — Stage 5: enforces motion physics and tactile feedback.
* `frontend-craft` — Stage 5: maintains UI engineering quality and states.
* `backend-craft` — Stage 5: designs schemas, transactions, and API contracts.
* `asset-pipeline` — Stage 5: optimizes media formats and license manifests.
* `security-audit` — Stage 5: conducts pre-launch security checks.
* `debug-triage` — Stage 5: isolates root causes of test and build failures.
* `code-quality-review` — Stage 5: reviews diffs across five axes with TDD checks.
* `diagram-architecture` — Stages 3–4: generates system diagrams, data flows, and ERDs.
* `docs-and-mcp` — Stage 5: builds MCP servers and binary office exports.
* `web-ultimate-builder` (module `17-measurement.md`) — Stage 6: event taxonomy, baselines, and A/B loops.
* `skill-forge` — validates skill changes if work modifies this collection.

## Reference Modules

* [Workflow Rhythm](references/01-rhythm.md)
* [Stages Detail](references/02-stages-detail.md)
* [Stage Gates](references/03-gates.md)
* [Doubt Gate](references/04-doubt-gate.md)
* [Object-Action Event Vocabulary](references/object-action.md)
