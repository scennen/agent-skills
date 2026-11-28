---
name: code-review-craft
version: 1.0.0
description: >-
  Team-grade code review: risk zones first (data, contracts, concurrency,
  errors — not style), Critical/Required/Optional/Nit scale, approve / request
  changes verdicts, file:line comments with rationale, and diff risk-zone
  classifier (scripts/diff-risk-scan.mjs). Review decides accept or reject — it
  does not rewrite code. Activates on: "review this PR", "check changes before
  merge", "code review", "what is wrong here", "look at this diff".
---

# Code Review Craft: Review as a Quality Gate

This skill answers: **can these changes be merged — and why?** Review decides "accept or reject". It does not rewrite code (the author does) or fix failing CI (`test-craft` does). It does not replace the linter or pre-release security audit (`security-audit`).

**Skill law:** review decisions, not tastes; every comment includes `file:line`, rationale, and a suggestion when possible.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "+1, LGTM" reviews without reading.
   * **Instead:** walk risk zones in order (data → contracts → concurrency → errors), then the rest.
   * **Why:** An empty LGTM approves invisible regressions.
2. ❌ Comments without line anchor and rationale.
   * **Instead:** `file:line` + what + why + suggestion (template in `templates/review-comment.md`).
3. ❌ Nitpicking style that the linter already catches.
   * **Instead:** linters and formatters are machines; humans check semantics.
4. ❌ "I don't like it" as justification.
   * **Instead:** argue from contract, invariant, past incident, or measurement.
5. ❌ Reviewing code that has not run.
   * **Instead:** green CI first; if red, return to author without review.

---

## 🧭 Protocol (5 Steps)

1. **Context:** what the PR solves and why (description, ticket). No description — stop, do not guess.
2. **Diff recon:** `node skills/code-review-craft/scripts/diff-risk-scan.mjs . --json` — risk zones from diff; review depth scales with zone.
3. **Zones by priority:** schema/migrations → auth/permissions → payments → public contracts → concurrency/state → error handling → rest (module 01).
4. **Comments:** each uses `templates/review-comment.md`; severity from module 02; group into coherent blocks instead of scattered nits.
5. **Verdict:** `approve` | `comment` | `request changes` — listing blockers by name.

## 🪜 Severity Scale

| Type | Meaning | Action |
| :--- | :--- | :--- |
| **Critical** | Data/money/auth/security compromised; production outage | Blocks merge |
| **Required** | Contract/invariant broken; wrong logic; unsafe for prod | Blocks merge |
| **Optional** | Non-blocking improvement: readability, simplification | Can merge, worth considering |
| **Nit** | Taste/minor detail | Non-blocking; author decides |

## 🔗 When to Activate

* PR before merging into main or an R2 zone; pre-release change review.
* "What is wrong with this diff?" — express mode: zones 1–4 and Required+ findings only.
* Author onboarding: calibrating "what counts as Critical on our team".

## 🤝 Integration with Other Skills

`test-craft` — tests before review; `security-audit` — separate pre-release gate; `code-janitor` — cleanup after verdict; `frontend-craft`/`backend-craft` — quality bars backing reviewer judgments.

## References

* [references/01-priority-zones.md](references/01-priority-zones.md) — zone order: what to check first and why.
* [references/02-severity-and-verdict.md](references/02-severity-and-verdict.md) — Critical/Required/Optional/Nit scale, verdict criteria, review DoD.
* [references/03-conduct-and-comments.md](references/03-conduct-and-comments.md) — tone, questions over assertions, batching comments, SLA.
* [references/04-checklists.md](references/04-checklists.md) — risk-zone checklists (data, auth, payments, concurrency).
* [templates/review-comment.md](templates/review-comment.md) · [templates/review-report.md](templates/review-report.md) — comment and report templates.
* [examples/review-pr-128.md](examples/review-pr-128.md) — sample PR review session.
* `scripts/diff-risk-scan.mjs` — diff risk-zone classifier; `--selftest`.
