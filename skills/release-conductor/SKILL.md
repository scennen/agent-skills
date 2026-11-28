---
name: release-conductor
version: 1.1.0
description: >-
  Release and CI/CD skill. Leads from "code is written" to "prod release without
  surprises": pre-publish gates (semver discipline, CHANGELOG vs version, clean
  tree — scripts/release-check.mjs), PR preview environments, expand-contract
  prod migrations, release notes with "what/why/migration/rollback", rollback
  plan, and "red -> rollback" criteria. Reads PASSPORT.md: R2 zones (deploy,
  payments, DB schema) require owner confirmation. Activates on: "release",
  "prepare release", "what to fix in CI", "rollback plan", "release notes",
  "prepare version release".
---

# Release Conductor: From "Code Is Written" to "Prod Release"

This skill answers: **what exactly ships to the user, how do we verify it, and how do we roll it back safely?** It does not write features or audit security. It turns "done" into a reproducible, reversible release.

---

## 🚫 Anti-Manifesto (What the Skill Forbids)

1. ❌ Releasing from a dirty tree or "worked locally".
   * **Instead:** `scripts/release-check.mjs` — clean branch, semver, CHANGELOG section.
   * **Why:** When it is unclear what shipped to prod, you can neither roll back nor explain it.
2. ❌ Migrations without expand-contract ("rename the column and ship").
   * **Instead:** expand → migrate → contract; DDL is applicable and reversible.
   * **Why:** Editing a live schema in one phase stops prod and loses data.
3. ❌ Friday evening release with no owner on shift.
   * **Instead:** release window with an on-call owner; stop rule: any red signal triggers rollback.
4. ❌ "We'll figure out rollback later."
   * **Instead:** write the rollback plan BEFORE the release alongside release notes.
   * **Why:** A release without a way back is a one-way door.
5. ❌ Publishing R2 changes (deploy, payments, schema) without the owner's "yes".
   * **Instead:** stop at the same gate as `intent-pipeline` Stage 0.
6. ❌ Release notes saying "various improvements".
   * **Instead:** what/why/migration/rollback — a reader without code understands the risk.

**Skill law:** reversibility first, speed second.

---

## 🧭 Protocol (6 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Passport:** R2 zones (deploy/payments/schema) and mode (`greenfield`/`brownfield`) from `PASSPORT.md` | `intent-pipeline` |
| 2 | **Gate:** `node skills/release-conductor/scripts/release-check.mjs . --strict` | [scripts/release-check.mjs](scripts/release-check.mjs) |
| 3 | **CI/CD loop:** PR previews, check matrix, blocking steps | [references/01-ci-cd-gates.md](references/01-ci-cd-gates.md) |
| 4 | **Prod migrations:** expand-contract, backup, old-and-new read plan | [references/02-migration-safety.md](references/02-migration-safety.md) |
| 5 | **Release notes + rollback:** [templates/release-notes.md](templates/release-notes.md); rollback plan in the same doc | [references/03-release-notes-and-rollback.md](references/03-release-notes-and-rollback.md) |
| 6 | **Post-release:** 30-minute watch, "keep rolling / rollback" decision | `observe-ops` |

---

## 🚦 release-check.mjs

```bash
node skills/release-conductor/scripts/release-check.mjs .          # report
node skills/release-conductor/scripts/release-check.mjs . --json   # for CI
```

Checks: semver in `package.json`; current version section in `CHANGELOG.md`; clean git tree (warning) and no duplicate tag (warning).

---

## 🤝 Links to the Collection

* `intent-pipeline` — Stage 6 → transition to release: gates measure, release delivers.
* `test-craft` — green CI and coverage: release prerequisite.
* `security-audit` — pre-release audit before Step 4 (R2).
* `observe-ops` — 30 minutes post-release: traffic, errors, rollback by stop rule.
* `backend-craft` — reversible migration rules (expand-contract).
