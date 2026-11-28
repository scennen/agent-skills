# 01. Root-Cause Search and Failure Localization

## 🔍 Phase 1: Gather Facts Before Hypotheses

1. **Separate facts from guesses.** Record the exact symptom, exit code, and error line first.
2. **Inspect recent changes.** Run `git diff` and review recent commits in affected modules.
3. **Isolate minimal input.** Shrink the failing scenario to one command, one request, or one test.

---

## 🧱 Phase 2: Layer-by-Layer Localization

Identify the exact system layer where the invariant breaks:

| Layer | First Checks |
| :--- | :--- |
| **UI / Browser** | Console errors, DOM tree, Network tab, and CORS headers |
| **API / Server** | Logs with `requestId`, request/response payloads, validation status |
| **Database** | SQL query, execution plan, column values, RLS policies |
| **Build / CI** | Node/runtime version, environment variables, cache, and lockfile |
| **Test Suite** | Broken mocks, stale expectations, test execution order |

If the flow crosses multiple stages, log inputs and outputs at each boundary. Run the scenario once and find where data first corrupts.

---

## 🕰️ Phase 3: Non-Deterministic Failure Matrix

| Failure Type | Symptoms | Localization Method |
| :--- | :--- | :--- |
| **Timing Race** | Fails randomly under concurrent load | Add timestamps and deliberate delay inside critical sections |
| **Environment Drift** | Passes locally, fails in CI | Compare Node versions, OS, locale, and environment variables |
| **State Leakage** | Fails only in full test run | Run the failing file alone and inspect globals or caches |
| **Edge-Case Input** | Depends on specific user records | Test empty fields, `null`, special characters, and timezone mismatches |
