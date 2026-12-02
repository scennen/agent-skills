# Module 06: EGM Model and Subagent Delegation

This module defines the **EGM (Elephant–Goldfish Model)** for orchestrators and subagents.
The model prevents long-session confirmation bias and protects the main context window.

---

## Elephant and Goldfish Roles

| EGM Role | Owner | Memory | Responsibilities | Forbidden |
| :--- | :--- | :--- | :--- | :--- |
| **Elephant** | Primary orchestrator (`intent` / `builder`) | Full session history, decisions, state | Interviews, `BRIEF`/`SPEC`/`TICKETS`, state updates, report synthesis | Writing product code in stages 0–4; approving own R2 plans without critique |
| **Goldfish** | Isolated subagents (`read-only`) | Zero: no chat history | Scouting, spec critique, code review, security audit, QA checks | Reading chat arguments; editing product code or state files |
| **Worker** | `slice-worker` in a separate branch | Slice ticket and design tokens | Implementing one slice with disjoint files | Modifying `PROJECT-STATE.md`, `HANDOFF.md`, `LEDGER.md`, or `SPEC.md` |

**Law of EGM:** finish the written spec and Goldfish review before writing product code.

---

## Goldfish Memory Firewall

When the Elephant spawns a Goldfish subagent, it enforces strict context boundaries:

1. **Pass only facts:** paths to `BRIEF.md`, `SPEC.md`, `TICKETS.md`, git diffs, and source files.
2. **Hide chat history:** omit conversation logs, user persuasion, and session rationalizations.
3. **Specify the target:** assign the review lens or role and require the compact output schema.

If a Goldfish cannot understand the spec without chat history, the spec is not ready for coding.

---

## Four Goldfish Spec Review Lenses (`doubt-critic`)

In stages 3–4, the Elephant audits `SPEC.md` and `TICKETS.md` via `agents/doubt-critic.md`:

| Lens | Review Question | What It Catches |
| :--- | :--- | :--- |
| **`zoom-out`** | Does this scope fit `## MVP` and the brief goal? | Scope bloat, extra layers, YAGNI violations |
| **`comprehension`** | Can a fresh agent follow this spec without chat memory? | Unstated assumptions, vague terms, missing `[УТОЧНИТЬ]` |
| **`codebase-details`** | Do paths, APIs, and schemas match real code? | Hallucinated files, mismatched contracts, style drift |
| **`implementation-readiness`** | Can workers build slices safely? | Missing error states, rollbacks, R2 gates, or test criteria |

Execution mode follows the pipeline profile:

* **`quick`:** skip subagents and run in the current session.
* **`standard`:** run one `doubt-critic` pass across all four lenses.
* **`full` or R2 zones:** spawn 2–4 parallel `doubt-critic` subagents, one per lens.

---

## Stage Delegation Map

| Stage / Phase | Subagent | Mode | Output Returned to Elephant |
| :--- | :--- | :--- | :--- |
| Stage 0 (`intake` / `passport`) | `agents/intake-scout.md` | `read-only` | Stack, stage, R2 zones, and state draft |
| Stages 3–4 (`spec` / `plan`) | `agents/doubt-critic.md` | `read-only` | Verdict `survives` / `wounded` / `dead` across EGM lenses |
| Stage 5 (disjoint slices) | `agents/slice-worker.md` | `write-isolated` | Completed slice in a separate branch |
| Stages 5–6 (pre-merge gates) | `agents/code-reviewer.md` + `agents/security-auditor.md` + `agents/qa-verifier.md` | `read-only` (parallel) | Diff review, 34-rule security audit, QA acceptance matrix |
| Maintenance (`cleanup`) | `agents/cleanup-scout.md` | `read-only` | `R0`/`R1`/`R2` deletion candidates before edits |

---

## Four Safety Rules

1. **Single State Owner.** Only the Elephant writes `PROJECT-STATE.md`, `HANDOFF.md`, `LEDGER.md`, and `SPEC.md`.
2. **Compact Return Contract.** Subagents return status, verdict, line-anchored findings, artifacts, and one next step.
3. **No Dialogue Delegation.** Keep `pipeline/interview` and `product-manager/discovery` user rounds in the primary chat.
4. **Runtime Fallback.** If the environment lacks subagents, execute the same isolation checklist in a clean chat or the current session.

See also: [04-doubt-gate.md](04-doubt-gate.md) · [02-stages-detail.md](02-stages-detail.md) · `agents/README.md`.
