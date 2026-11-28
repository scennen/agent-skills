# Module 01: CI/CD Loop and Preview Environments

## Principles

- Every PR gets an ephemeral preview environment if hosting allows; link it in the PR.
- Blocking steps: build → unit/component tests → `test-scan --strict` → `budget-check` (frontend) → security secret scan.
- Merge only on a green pipeline; "rerun and forget flaky tests" is forbidden (see `test-craft`).

## Minimal Pipeline

1. `build` — artifact builds.
2. `test` — unit + component; integration runs on `main` or nightly if slow.
3. `quality` — `test-scan.mjs --strict`, lint, `budget-check`.
4. `security` — secret scan (gitleaks-style), `npm audit` with severity threshold.
5. `preview` — preview + smoke (home/key path opens).

## Pre-Release (Extended)

- Full integration suite on a clean DB.
- `release-check.mjs` green.
- On-call owner assigned; release window off-peak.

## Pipeline Metrics

- Push-to-result time ≤ 10 minutes; flaky red rate ≤ 2%.
- Rollback time ≤ 15 minutes (procedure rehearsed).

## Pipeline Design (Before the First Workflow)

1. **Fail fast, step order:** lint/format → static (types, `tsc --noEmit`) → unit → build → integration → e2e smoke. Cheap checks must not wait for expensive ones; red on step 1 never reaches e2e.
2. **Cache that never masks gaps:** cache key = lockfile hash (+ tool version). Cache changes only speed, never check composition. When unsure — `cache bust` and run clean.
3. **Version matrix by contract, not "for show":** library → supported LTS versions; service → one target version. An extra axis (OS × version × DB) multiplies CI time by N for zero gain.
4. **Secrets in CI:** only via OIDC/secret manager (GitHub Environments, vault), never in YAML and never in `pull_request_target` from forks. Give tokens minimal scope.
5. **Artifacts as evidence:** build, coverage, secret scan report, SBOM — attach to the run; "green checkmark without artifacts" is rejected for R2 changes.
6. **Branch protection:** direct push to main is blocked, and merges require passing checks. For R2 zones (deploy, auth, schema), require ≥ 1 review from the zone owner.
7. **Flaky tests — quarantine with a deadline:** isolate flaky tests, track metrics, and assign an owner and fix date. "Retry x3 until green" is forbidden.

## Reference Skeleton (GitHub Actions)

```yaml
on: [push, pull_request]
jobs:
  fast:                       # ~1 min: lint, types, unit — fail fast
    steps: [checkout, setup-node (cache: lockfile-keyed), npm ci, npm run lint, npm test]
  build:                      # depends on fast
    steps: [npm ci, npm run build, upload-artifact: dist]
  integration:                # clean services (postgres), migrations on empty DB
    steps: [npm ci, npm run test:integration]
```

Zero-dep projects: replace `npm ci` with direct calls to collection scripts (`validate`, `ci`, `verify`) — as in this repository.

## CI Health Metrics

* **Mean time to green** per PR ≤ 10 min; **flaky rate** ≤ 2%; **time-to-restore** after red main ≤ 30 min (revert-first).
* **Lead time** push→merge tracked weekly; growth without larger diffs = infrastructure problem.

## Pipeline Design Checklist

- [ ] Steps ordered by failure cost (fail fast)
- [ ] Cache keys from lockfile; cache never alters check composition
- [ ] Secrets via OIDC/Environments, none in YAML
- [ ] Required checks + main protection; R2 zones behind owner review
- [ ] Flaky tests quarantined with a deadline; retry gates do not hide regressions
- [ ] Artifacts (build/coverage/scan) are saved
