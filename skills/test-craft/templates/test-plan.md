# Test Plan: <project/feature>

> `intent-pipeline` Stage 4/5 artifact. Built on `PASSPORT.md` (scope, R2 zones).

## Passport (Link and Summary)

- Scope: `<landing|application>` · Mode: `<greenfield|brownfield>`
- R2 zones: <payments / auth / DB / deploy / …>

## Risk Matrix and Order

| # | Risk | Test layer | Location | Acceptance criterion |
| :--- | :--- | :--- | :--- | :--- |
| R-01 | <payments: duplicate webhook> | integration | tests/integration/billing | repeat with same key → one order |

## Pyramid by Product Type

- Unit: <what> · Integration: <what> · E2E: <N paths> · Smoke: <pages>

## Quarantine (Known Flaky Tests)

| Test | Owner | Deadline | Reason |
| :--- | :--- | :--- | :--- |

## Pre-Merge Gates

- [ ] CI green on merge-commit
- [ ] Coverage does not drop on changed files
- [ ] `test-scan --strict` clean on R2 zones
- [ ] Migrations apply and roll back

## Open Questions

- [ ]
