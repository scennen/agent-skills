---
name: debug-triage
version: 1.0.0
description: >-
  Guides systematic debugging, root-cause localization, and bug isolation.
  Follows the Stop-the-Line protocol before any code edits: minimal failure
  reproduction, service boundary tracing, flaky race-condition triage, and
  Prove-It RED-GREEN regression tests. Trigger when diagnosing test failures,
  build crashes, intermittent flakes, or unexpected regressions.
---

# Debug Triage: Systematic Root-Cause Investigation

This skill answers one core question: **Did you prove the root cause before editing code?** It does not design features. It stops guesswork, isolates the failing boundary, and locks in a regression test.

---

## 🚫 Anti-Manifest (Forbidden Practices)

1. ❌ Guessing fixes before proving the failure cause.
   * **Instead:** Investigate first and identify the exact failing mechanism from runtime evidence.
   * **Why:** Blind symptom fixes create new bugs and hide the real defect.
2. ❌ Ignoring full error messages and stack traces.
   * **Instead:** Read the full stack trace, error codes, file paths, and recent `git diff`.
   * **Why:** Logs almost always point straight to the failing line.
3. ❌ Endless blind patches stacked on a broken fix.
   * **Instead:** If three fix attempts fail, stop and reconsider the module architecture.
   * **Why:** Three consecutive failures prove your mental model of the system is wrong.
4. ❌ Skipping regression verification after a fix.
   * **Instead:** Write a failing test (RED), apply the minimal fix, and run the full test suite.
   * **Why:** Without a reproducing test, the same bug returns in future changes.

**Iron Law:** Never edit production code until you confirm the root cause.

---

## 🧭 Skill Navigator

| Task | Guide |
| :--- | :--- |
| Failure reproduction, layer localization, and flaky defect matrix | [01-root-cause-and-bisect.md](references/01-root-cause-and-bisect.md) |
| Hypothesis ranking, Prove-It test template, and triage report | [02-regression-guard.md](references/02-regression-guard.md) |

---

## ⚙️ Stop-the-Line Protocol (5 Steps)

1. **Stop.** Pause feature work and capture the complete error output.
2. **Reproduce.** Trigger the failure reliably with the smallest input or test case.
3. **Localize.** Inspect inputs and outputs across boundaries: UI → API → DB → environment.
4. **Fix the root cause.** Write a RED test, apply a minimal fix, and confirm GREEN.
5. **Verify fully.** Run affected tests, the build, and the full suite without skips.

---

## 🤝 Related Skills

* `code-quality-review` — Reviews the fix diff and checks test discrimination.
* `backend-craft` — Diagnoses database races, `requestId` logs, and transaction deadlocks.
* `frontend-craft` — Debugs layout shifts, CLS spikes, and browser runtime errors.
* `intent-pipeline` — Returns to spec design if debugging exposes an architectural flaw.
