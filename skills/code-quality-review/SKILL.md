---
name: code-quality-review
version: 1.0.0
description: >-
  Guides deep module design, five-axis pull-request review, safe refactoring,
  and TDD test-value evaluation. Inspects diffs alongside caller code across
  correctness, simplicity, architecture, security, and speed. Calibrates
  finding severity and enforces RED-GREEN test discipline. Trigger when
  reviewing diffs, simplifying complex modules, refactoring safely, or auditing
  test discrimination.
---

# Code Quality Review: Deep Modules and Five-Axis Critique

This skill answers one core question: **Does the change improve code health with test-proven behavior?**

It does not design UI or write copy. It keeps modules simple and tests honest.

---

## 🚫 Anti-Manifest (Forbidden Practices)

1. ❌ Shallow pass-through wrappers and premature abstractions.
   * **Instead:** Build deep modules with small interfaces and rich implementations. Generalize only at the third use case.
   * **Why:** Thin wrappers scatter logic across dozens of files and hurt readability.
2. ❌ Reviewing only changed diff lines without reading callers.
   * **Instead:** Inspect calling modules, shared type contracts, and affected tests around the diff.
   * **Why:** Signature changes often break adjacent files outside the patch window.
3. ❌ Opportunistic edits to unrelated neighboring code.
   * **Instead:** Apply surgical changes traced directly to the task. Remove only unused imports from your edit.
   * **Why:** Unrelated refactoring obscures the diff and introduces hidden regressions.
4. ❌ Coverage-chasing tests that mock core business logic.
   * **Instead:** Write RED-GREEN tests against observable contracts and prove failure on a real bug.
   * **Why:** Mocking the function under test validates author mistakes instead of real behavior.

**Core Law:** The best code stays unwritten; the best module hides complexity behind a simple seam.

---

## 🧭 Skill Navigator

| Task | Guide |
| :--- | :--- |
| Five-axis diff review, simplification recipes, and severity calibration | [01-five-axis-review.md](references/01-five-axis-review.md) |
| Deep module design, RED-GREEN TDD loop, and test value audit | [02-tdd-and-test-value.md](references/02-tdd-and-test-value.md) |

---

## ⚙️ Fast Review and Refactoring Protocol

1. **Read surrounding context.** Inspect modified files and all callers outside the diff.
2. **Evaluate five axes.** Check correctness, simplicity, architecture depth, security, and performance.
3. **Offer a structural fix.** Never say "too complex" without a recipe: propose merging, dispatch tables, or deleting a layer.
4. **Verify test discrimination.** Confirm tests fail when an invariant breaks, then run the full test command.

---

## 🤝 Related Skills

* `debug-triage` — Investigates root causes when a review exposes a broken invariant.
* `security-audit` — Audits trust boundaries, credentials, and security controls in depth.
* `backend-craft` — Defines standards for database transactions, SQL queries, and API contracts.
* `frontend-craft` — Enforces UI component quality, accessibility, and state handling.
