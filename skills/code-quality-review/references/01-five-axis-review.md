# 01. Five-Axis Review and Structural Fixes

## 🧭 Five Evaluation Axes

Inspect the change and its connected files across five axes:

| Axis | Core Question | What to Inspect |
| :--- | :--- | :--- |
| **1. Correctness** | Does the code handle inputs without silent failures? | Edge cases (`null`, empty arrays), race conditions, error paths |
| **2. Simplicity** | Can you express the logic shorter and clearer? | Deep nesting, dead code, clever tricks over direct code |
| **3. Architecture** | Does the change lower total system complexity? | Feature leakage into shared layers, duplicate branches, loose types |
| **4. Security** | Do trust boundaries reject untrusted input safely? | Schema validation at entry, SQL parameters, IDOR checks, zero secrets |
| **5. Speed** | Does the hot path hold up under load? | Loop N+1 queries, unpaginated scans, redundant allocations |

---

## 🛠️ Structural Refactoring Recipes

Pair every review finding with one concrete action:

1. **Replace `if/else` chains with a lookup map.** Move type-specific branches into one uniform configuration table.
2. **Delete pass-through wrappers.** If a function only forwards arguments without adding logic, inline or remove it.
3. **Separate orchestration from pure calculation.** Keep pure math functions independent from database or network I/O.
4. **Pull feature logic out of shared modules.** Keep domain-specific rules next to the entity that owns them.
5. **Lock down boundary types.** Validate schemas at entry so inner helpers skip repetitive defensive checks.

---

## ⚖️ Severity Calibration and Deduplication

* **Critical:** Data loss, authorization bypass, leaked keys, or crash on the primary flow.
* **High:** Wrong calculations, skipped validation, or blocking scenario defect.
* **Medium:** N+1 query, missed rare edge case, or broken error message.
* **Low:** Variable naming or local cleanup with zero runtime impact.

If two checks flag the same file line, merge them into one finding at the higher severity.

---

## 🎯 Diff Approval Rule

Approve a change if it clearly improves overall codebase health and passes all tests. Never block a merge over minor personal style preferences.
