---
name: test-craft
version: 1.3.0
description: >-
  Testing skill for services, code, and design. From test inventory to green
  CI: risk matrix (money, auth, data first), product-type pyramid (landing —
  smoke; web-app — unit + component + critical-path e2e; backend-api — unit +
  integration + contract + migrations; library — public API tests), test
  quality via scripts/test-scan.mjs (assertionless tests, .skip and .only,
  sleep waits, snapshot abuse, empty catch), pre-merge gates (green CI,
  coverage does not drop on changed files). Reads PASSPORT.md from
  intent-pipeline: R2 zones tested first. Includes regression testing
  (regression pack), load testing (smoke via scripts/load-check.mjs and load
  profiles), and bug-fix protocol (repro -> fix -> regression test -> verify).
  Activates on: "test the service", "add test coverage", "why aren't tests
  catching bugs", "check test quality", "test strategy", "regression", "load
  test", "fix a bug".
---

# Test Craft: Can We Trust That the Project Works?

This skill answers: **on what basis do we believe this works?** It does not write business logic or clean dead code (`frontend-craft` and `code-janitor` do that). It builds, checks, and maintains the verification system — from reconnaissance to green CI.

---

## 🚫 Anti-Manifesto (What the Skill Forbids)

1. ❌ Checkbox tests: a test without an assertion or a snapshot mirror of code.
   * **Instead:** every test fails when the contract it protects breaks.
   * **Why:** A test that always passes is worse than no test: it creates false confidence.
2. ❌ Coverage for percentage's sake: mocks instead of real integrations for money, auth, and data.
   * **Instead:** product-type pyramid (see `references/01-test-pyramids.md`); money/auth/DB require an integration suite.
   * **Why:** 100% mock coverage misses contract and schema bugs.
3. ❌ "Just rerun" flaky tests.
   * **Instead:** quarantine with owner and deadline + fix in the same session; flaky sources: clock, randomness, network, shared mutable setup.
   * **Why:** Flaky tests train the team to ignore red CI.
4. ❌ Silently skipping a failing test before merge (skip/only).
   * **Instead:** either fix or quarantine with a reason and owner; `.only` is a blocking `test-scan` finding.
   * **Why:** A skipped failure is hidden debt that the release will pay for.
5. ❌ Testing implementation instead of behavior (asserting on internal fields and calls).
   * **Instead:** test by contract: input → observable output/effect.
   * **Why:** Implementation tests break on every refactor and cancel its safety net.
6. ❌ New test dependencies without owner consent in brownfield.
   * **Instead:** write in the style of existing tests; a new runner/assertion style needs an explicit "yes".
   * **Why:** Two test frameworks in one project are worse than one.

**Skill law:** risks first (money → auth → data), coverage second, never the reverse.

---

## 🧭 Protocol (7 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Passport:** read `docs/plans/<slug>/PASSPORT.md` (scope, stage, R2 zones) or generate: `node skills/intent-pipeline/scripts/passport.mjs .` | `intent-pipeline` |
| 2 | **Inventory:** `node skills/test-craft/scripts/test-scan.mjs . --json` — tests, types, findings; check CI and coverage config | [02-test-quality.md](references/02-test-quality.md) |
| 3 | **Risk matrix:** passport R2 zones (payments, auth, DB) tested first; rest by probability × impact | [03-risk-matrix.md](references/03-risk-matrix.md) |
| 4 | **Plan:** `TEST-PLAN.md` in the plan folder — layers, product-type pyramid, exit criteria | [templates/test-plan.md](templates/test-plan.md) |
| 5 | **Slices:** one risk = one slice; write tests in existing style; check design via `verify-browser` (do not duplicate) | [01-test-pyramids.md](references/01-test-pyramids.md) |
| 6 | **Gates:** green CI; coverage does not drop on changed files; `test-scan --strict` clean on R2 zones; migrations reversible | [04-gates-and-ci.md](references/04-gates-and-ci.md) |
| 7 | **Report:** `TEST-REPORT.md` — what is covered, what is quarantined, what remains a risk | [templates/test-report.md](templates/test-report.md) |

---

## 🧭 Test Types (Navigator)

| Type | Where and how |
| :--- | :--- |
| Functional | Unit/component/integration/e2e — this skill, Modules 01–04 |
| Regression | Regression pack + coverage ratchet — [references/05-regression-testing.md](references/05-regression-testing.md) |
| Load | Load/stress/spike/soak profiles; zero-dep smoke `scripts/load-check.mjs` — [references/06-load-and-performance.md](references/06-load-and-performance.md) |
| UI testing | Browser/a11y/CLS/LCP — `web-ultimate-builder` (`verify-browser`), do not duplicate |
| Security check | `security-audit` (34 rules) — before release |
| Bug fixing | repro → fix → regression test → verify — [references/07-bug-fixing.md](references/07-bug-fixing.md), [templates/bug-report.md](templates/bug-report.md) |
| TDD loop | New code via red → green → refactor; legacy via characterization tests — [references/08-tdd-loop.md](references/08-tdd-loop.md), [templates/tdd-task.md](templates/tdd-task.md) |
| Quality contract | `CONSTRAINTS.md` with numbers + `scripts/plan-watch.mjs` catches bar weakening in diff — [references/09-constraints-contract.md](references/09-constraints-contract.md), [templates/constraints.md](templates/constraints.md) |

## 🔺 Pyramid by Product Type (Summary)

| Scope (from passport) | Unit | Main layers |
| :--- | :--- | :--- |
| `landing` | page | end-to-end smoke: opens, form submits, links live, performance budget (`budget-check`) |
| `web-app` | critical path | unit (logic) → component (UI states) → e2e 3–7 paths (login, payment, key action) |
| `backend-api` / service | endpoint/contract | unit (rules) → integration (DB) → contract (response schema) → migrations (up/down) |
| `library` | public API | public export tests + semver discipline |

Details: [references/01-test-pyramids.md](references/01-test-pyramids.md).

---

## 🔎 test-scan.mjs (Capabilities)

```bash
node skills/test-craft/scripts/test-scan.mjs .            # human report
node skills/test-craft/scripts/test-scan.mjs . --json     # for automation
node skills/test-craft/scripts/test-scan.mjs . --strict   # exit 1 on findings (for CI)
```

Findings: assertionless tests, fewer than 1 assertion per test, `.skip` / `.only` / `.todo`. Also catches hard waits ≥ 500 ms, unchecked `toMatchSnapshot`, empty `catch {}`, shared mutable variables. The scanner modifies nothing.

---

## 🤝 Links to the Collection

* `intent-pipeline` — Stages 0 (passport), 5 (slices): test plan maps to Stage 5 slices.
* `web-ultimate-builder` (`verify-browser`) — browser checks, a11y, LCP/CLS: for design and frontend.
* `security-audit` — if auth is an R2 zone, write its tests first, then audit.
* `code-janitor` — cleans dead tests and duplicates after the pyramid stabilizes.
* `backend-craft` — idempotency and transactions: its checklist is the mandatory integration test list.

---

## Example

`examples/billing-saas-plan.md` — fictional test plan for a subscription API (migrations, payment webhooks, idempotency) with disclaimer.
