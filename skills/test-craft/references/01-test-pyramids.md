# Module 01: Test Pyramids by Product Type

Use scope from the passport (`landing` | `application`) and type (`web-app` | `backend-api` | `library` | `docs`).
Layer rule: bottom layers are cheap and numerous, top layers are expensive and targeted. Skipping bottom layers for top ones is forbidden.

## Landing (Landing Page / Static Project)

Goal: the page opens and leads to the target action. No unit suite is needed.

- End-to-end smoke: home and all main pages return 200, no broken links on the visible version.
- Form: submission succeeds (or is mocked in dev), shows success and error states.
- Performance budget: `budget-check` as a gate (LCP/bundle size).
- Visual check: screenshot of key screen when design changes.

## Web-app (Application with UI)

- Unit: business logic without DOM (calculations, formatters, permissions). Fast, isolated.
- Component: critical UI states from the project header (loading, error, empty, success).
- E2E (3–7 paths, no more): signup/login, key action to outcome, payment if present.
- Data: seed fixtures; e2e never run on prod and never depend on run order.

## Backend-API (Service)

- Unit: domain rules, validation, access permissions.
- Integration: real queries against a live DB (testcontainers/local instance). An empty mock DB won't do: schema contract is verified by fact.
- Contract: response schema (OpenAPI/JSON Schema) — consumers do not break silently.
- Migrations: apply on clean DB + rollback (`down`) with zero data loss.
- Idempotency: repeating a request with the same key creates no duplicates (see `backend-craft`, Module 07).

## Library

- Test only the public API (exports); do not pin internal modules.
- Semver discipline: breaking behavior = major + migration note.
- Public types (if any) are verified by a dedicated type test.

## What Does Not Count as a Pyramid

- 100% unit with zero integration and one e2e.
- Snapshot mirror without understanding what is locked.
- An e2e farm of 40 scenarios breaking on any padding tweak.
