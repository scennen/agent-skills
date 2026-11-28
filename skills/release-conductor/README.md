# Release Conductor: From "Done" to Prod Release

> Makes releases reproducible and reversible: gates, previews, migrations, release notes, and rollback plan.

## When to Activate

1. "Release this version", "prepare the release", "ship the build".
2. "What should be in CI before merge/release".
3. "How to roll back a release", "write release notes", "safe schema migration".

## Focus

Failure mode: "code is ready", then nobody knows what goes to prod, who approves an R2 change, or how to revert. This skill turns release into a procedure: verifiable gates, documented rollback, and post-release observation.

## What's Inside

* `scripts/release-check.mjs` — zero-dep gate: semver, CHANGELOG vs version, clean tree, and duplicate tags.
* `references/01-ci-cd-gates.md` — CI/CD loop: preview environments, pipeline design (fail fast, lockfile cache, OIDC secrets, branch protection, flaky quarantine), reference GitHub Actions skeleton.
* `references/02-migration-safety.md` — expand-contract migrations on a live schema.
* `references/03-release-notes-and-rollback.md` — notes template and rollback criteria.
* `templates/release-notes.md` — canonical release note format.

## Role in the Development Cycle

Sits between review/audit (`code-janitor`, `security-audit`, `test-craft`) and operations (`observe-ops`). Input is `PASSPORT.md`: R2 zones (deploy, payments, DB) require explicit owner approval, as everywhere in the collection.

## Links to the Collection

| Peer | Role |
| :--- | :--- |
| `intent-pipeline` | Passport and R2 stop rule; Stage 6 → release. |
| `test-craft` | Green CI and coverage ratchet are prerequisites. |
| `security-audit` | Pre-release audit for R2 changes. |
| `observe-ops` | Post-release observation and "continue/rollback" decision. |
