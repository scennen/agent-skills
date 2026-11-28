# Module 07: Bug Fixing — repro → fix → regression → verify

## Protocol

1. **Reproduce (repro):** minimal steps to trigger the bug; without repro, the bug does not exist.
2. **Classify:** SEV1 (prod/data/money/security — fix immediately, rollback if faster), SEV2 (blocks key path), SEV3 (noticeable, non-blocking), SEV4 (cosmetic).
3. **Diagnose:** read stack trace and logs; hypothesis → check; no guessing.
4. **Fix:** minimal change closing the whole class, not just the symptom; R2 (payments/auth/schema) requires owner confirmation.
5. **Regression test:** every SEV1/SEV2 bug becomes a test that would fail before the fix (this builds the regression pack).
6. **Verify:** run project checks (npm test, validators, build) + repeat repro steps — bug is gone; attach output.
7. **After:** if SEV1/SEV2, log in `LEDGER.md` and write postmortem (`observe-ops`); if the class repeats, discuss in `intent-pipeline` (architecture).

## Bug Report Template

`templates/bug-report.md`: steps → expected → actual → env/version → logs/trace → SEV → repro command.

## Anti-Patterns

- "Cannot reproduce — not a bug" → gather conditions (browser, role, data, timing).
- Fix without a test → regression will return.
- Editing three places "while at it" → dead code and new bugs (cleanup is a separate `code-janitor` pass).
- Silence after fix → a bug report must close with a verify checklist, not a feeling.
