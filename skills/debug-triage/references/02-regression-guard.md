# 02. Hypothesis Testing and Regression Guard

## 🧪 Rank Hypotheses Before Editing

1. List two or three probable root causes.
2. Order hypotheses by the cheapest falsification check.
3. Test the top hypothesis against code or a diagnostic command first.
4. Hold off on editing code until one mechanism explains every observed fact.

---

## 🛡️ Prove-It Pattern (RED → GREEN)

Start every bug fix with a failing regression test:

1. **Write a failing test (RED).** Reproduce the exact bug report and confirm the test fails on current code.
2. **Apply the minimal fix.** Fix the root cause directly instead of hiding symptoms behind `if (x) return`.
3. **Verify green (GREEN).** Run the new test first, then run the full repository suite.
4. **Stop after three failed tries.** If three fix attempts fail, stop and review the component design.

---

## 📋 Three-Line Triage Report

Summarize every completed bug fix in three lines:

* **Root Cause:** Which invariant broke and in which exact file.
* **Fix:** What minimal change eliminated the underlying defect.
* **Verification:** Which command and test prove the bug stays fixed.
