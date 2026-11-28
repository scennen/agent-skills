# Before/After Security Report Format

The Before/After report is the sole deliverable of an audit. Keep one consistent format: summary counts, release verdict, and remediation table.

---

## Report Template

```markdown
# [YYYY-MM-DD] — Pre-Release Security Audit

## Summary

| Section | Rules | PASS | N/A | FAIL |
| :--- | :---: | :---: | :---: | :---: |
| I. Keys and Database | 7 | n | n | n |
| II. Authorization and Admin | 7 | n | n | n |
| III. Attacks and Input | 6 | n | n | n |
| IV. API and Files | 6 | n | n | n |
| V. Production Hygiene | 4 | n | n | n |
| VI. Payments and Integrations | 2 | n | n | n |
| VII. Access Control (IDOR) | 1 | n | n | n |
| VIII. Personal Data (152-FZ) | 1 | n | n | n |
| **Total** | **34** | **n (n%)** | **n** | **n** |

## Verdict

Failing Blocker rules: [list IDs or "none"].
Decision: [Release approved / Release blocked pending fixes below].

## Before/After Remediation Plan

| ID | Rule | Before (Fact) | After (Fix) | Verification |
| :--- | :--- | :--- | :--- | :--- |
| SEC-nn | rule title | observed state in code | exact change to apply | repeatable verify step |

## Appendix

Raw outputs from verification runs: `check.mjs`, CORS grep, `Set-Cookie`, and `npm audit`.
```

---

## Summary Math Rules

1. Section rule counts must sum exactly to 34 (`7 + 7 + 6 + 6 + 4 + 2 + 1 + 1 = 34`).
2. Compute pass percentage against evaluated rules without rounding up (`PASS / (34 - N/A) * 100`).
3. Approve release only when zero Blocker rules remain in `FAIL` status.
4. Give every Before/After row an explicit rule ID and repeatable verification command.
