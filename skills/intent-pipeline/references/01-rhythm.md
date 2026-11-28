# Work Rhythm: "Day 2", MVP Loop, LEDGER, and Modes

Detailed pipeline rhythm. See [SKILL.md](../SKILL.md) for the stage summary, and [02-stages-detail.md](02-stages-detail.md) for full Stage 0–6 text.

---

## ⚡ "Day 2" Mode (Brownfield Fast-Track / Slice Profile)

When a web service is already live and evolving in iterations, do not recreate documentation from scratch.

### Incremental Development Protocol:
1. **Read existing context:**
   * The agent reads `SPEC.md`, `ARCHITECTURE.md`, and `design-tokens.css` from the project.
   * The architecture and token grid stay unchanged.
2. **Express delta interview (1–2 targeted questions):**
   * "Which new user story are we implementing in this increment?"
   * "Which new tables, fields, or API endpoints are affected?"
3. **Generate a 4-layer slice (`[SLICE-ID]`):**
   * Add a slice card to existing `TICKETS.md` with four mandatory layers:
     - **Layer 1: Schema / Migration** — SQL migration with `ENABLE ROW LEVEL SECURITY`.
     - **Layer 2: Backend API** — server endpoint with Zod validation and `Idempotency-Key`.
     - **Layer 3: Frontend UI** — component in `operate-app` supporting 6 screen states.
     - **Layer 4: Verification** — data convergence test, `live-dom-audit` check, and `budget-check`.
4. **Automatic gate check:**
   ```bash
   node skills/intent-pipeline/scripts/gate.mjs slice docs/plans/<slug>
   ```

---

---

## 🚀 MVP in the Pipeline

If the goal is live hypothesis testing (usually from `hypothesis-forge`), the pipeline leads to an **MVP**. This is a minimal end-to-end path for a real user, not a "full product".

Rules:

1. **Input:** a hypothesis with a signal (`HYPOTHESIS.md`) or an explicit "first live launch" goal.
2. **Spec (Stage 3)** must include a `## MVP` section: for whom / included / NOT included / continue/pivot/kill criteria. Without it, the spec is incomplete (Gate 3 warns softly).
3. **Plan (Stage 4):** Slice 01 (or `[MVP]`) is an end-to-end value path for one user. Demo = "works for an outside person", not just "builds in the browser".
4. **Build (Stage 5):** prioritize the real user and feedback; defer non-functional wishes (roles, settings, i18n) deliberately.
5. **Measure (Stage 6):** check against the `## MVP` criteria. Kill/pivot → route to `grill-me` about a pivot, not "finish and relaunch".

---

---

## 📒 Execution Log (LEDGER.md)

`docs/plans/<slug>/LEDGER.md` holds an append-only log of stops and decisions. It is the single source of truth for what the agent did and what the human decided. Read it first in a new session.

```markdown
## 2026-11-10 · Slice 03: <title>
- Done: <…> · Checks: <…> · Remaining: <…>
- Human decision: "<answer>" at <time> or assumption [ASSUMPTION: …]
```

Rules:

1. Record after each slice (Stage 5), at every R2 stop, and at session end before finishing work.
2. Include in the entry: what was done, how it was verified, what remains, and what the human decided.
3. In greenfield, one entry = one stop = waiting for "ok". In brownfield, record discovered decisions of the existing project.
4. `LEDGER.md` prevents "2 hours of autonomous work without alignment" at the data level, not just through rules.

---

## 🔀 Execution and Routing Modes (by Passport Verdict)

### 🔀 Execution Modes

* **Greenfield** (passport: `empty|idea|prototype` — from scratch): work gradually with checkpoints. One slice = one stop: report to the user and wait for "ok". "Two hours without a single question" is forbidden. Landing page: at most 1–2 slices before the first shown demo.
* **Brownfield** (passport: `mvp|production|brownfield` — the project already exists): run read-only reconnaissance first (stack, conventions, `AGENTS.md`, linter and tsconfig files, directory structure). Record discovered decisions in `PASSPORT.md` under "existing decisions". Next: ask when unclear instead of guessing; match existing code style; add new dependencies or patterns only with explicit owner consent.

### 🔀 Routing Modes (Stage 0)

Before starting the pipeline, check for `docs/plans/<slug>/` and `SPEC.md`:
* **GREENFIELD mode (new product from scratch):**
  - If `SPEC.md` is missing — strictly pass all stages 0 → 1 → 2 → 3 → 4 → 5 → 6.
* **FAST-SLICE mode (`/slice` command in an existing project):**
  - If approved `BRIEF.md`, `SPEC.md`, and `design-tokens.css` already exist:
    1. Skip Stages 1–2 (ask at most 2 clarifying questions about the new feature).
    2. Append the new user story to `SPEC.md` and one new slice to `TICKETS.md`.
    3. Jump straight to **Stage 5 (Build)**, strictly reusing existing `design-tokens.css` and project components.

---
