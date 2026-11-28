# Module 02: Severity and Verdicts

## Critical (Merge Blocker)

Signals: secret leak; auth bypass; data loss or corruption; wrong money math; remote DoS (unvalidated input, infinite loop).
Action: request changes; escalate to zone owner; if found after merge, open an incident (`observe-ops`).

## Required (Merge Blocker)

Signals: broken API contract; key invariant regression; wrong business logic; missing error handling on data path; missing migration for schema change.
Action: request changes listing Required items by name.

## Optional (Non-Blocker)

Simplifications, readability, moderate deduplication, better testability.
Action: comment; author decides; safe to merge.

## Nit (Taste)

Import order, line length, minor naming.
Action: non-blocking; one line; author's free choice.

## Verdicts

| Verdict | When |
| :--- | :--- |
| **approve** | Zero Critical/Required; Optional/Nit allowed |
| **comment** | Has Optional; zero blockers; author decides |
| **request changes** | Has Critical or Required; list blockers explicitly |

## Review Definition of Done

- [ ] Entire diff read (not just familiar files)
- [ ] Zones 1–6 checked or marked "not applicable"
- [ ] Blockers named with `file:line`
- [ ] Verdict delivered within 30 minutes or delay justified
- [ ] Optional/Nit not disguised as Required
