---
name: security-audit
version: 1.1.0
description: >-
  Executes pre-release security audits across 34 rules in
  data/security-checklist.csv: secret leaks, Postgres RLS, server auth, IDOR,
  CSP headers, magic-byte upload checks, webhook HMAC, SSRF, npm audit, and
  152-FZ compliance. Runs a double audit (Do vs facts, Don't vs bans) with
  scripts/check.mjs and outputs a Before/After report blocking release on
  Blocker failures. Trigger on: run security audit, check before release,
  find vulnerabilities.
---

# Security Audit: 34 Pre-Release Rules

This skill answers one question: **Is this application safe to open to real users?**

It writes no business features or UI components. It verifies projects against measurable security rules and blocks release whenever any Blocker rule fails.

---

## 🚫 Anti-Manifesto (Forbidden Patterns)

1. ❌ Auditing by trust or verbal assumptions.
   * **Instead:** Prove every rule with inspected source code, config, or command output.
   * **Why:** Assumed security controls fail silently in production and leak user data.

2. ❌ Hiding or downplaying failed audit checks.
   * **Instead:** Record `FAIL` openly and attach a concrete remediation plan.
   * **Why:** Unreported vulnerabilities stay exposed in production.

3. ❌ Deferring security checks until after launch.
   * **Instead:** Run this audit as a hard pre-release gate before deployment.
   * **Why:** Fixing broken auth or database policies after launch costs 10x more.

4. ❌ Eyeballing repositories manually for leaked credentials.
   * **Instead:** Run automated secret scanners (`scripts/check.mjs`, `gitleaks`, `trufflehog`) across source and Git history.
   * **Why:** Manual reviews miss tokens buried in dotfiles, logs, or old commits.

**Skill Law:** Any failing Blocker rule halts release. Blocking IDs: `SEC-01`, `SEC-02`, `SEC-03`, `SEC-06`, `SEC-08`, `SEC-14`, `SEC-15`, `SEC-18`, `SEC-27`, `SEC-28`, `SEC-30`, `SEC-33`, `SEC-34`.

---

## 🧭 Audit Protocol (4 Steps)

| Step | Action | Reference |
| :--- | :--- | :--- |
| 1 | Collect facts: stack, database, forms, payments, admin routes | Project codebase |
| 2 | Evaluate all 34 rules in `data/security-checklist.csv` | [01-double-audit.md](references/01-double-audit.md) |
| 3 | Run double check: `Do` vs facts, `Don't` vs bans | [02-before-after-review.md](references/02-before-after-review.md) |
| 4 | Write Before/After report with status, risk, and fix plan | [02-before-after-review.md](references/02-before-after-review.md) |

## ⚖️ Failure Severity Scale

| Severity | Release Impact |
| :--- | :--- |
| **Blocker (13 rules)** | Release stays blocked until fixed and re-verified. |
| **Critical** | Fix within 24 hours; block release if exploitable externally. |
| **Medium** | Ship with a scheduled backlog ticket within 7 days. |

## 🤖 Automated CI Gate (`scripts/check.mjs`)

Run the bundled scanner to fail CI with **exit code 1** on blocking issues:

```bash
# Run locally or inside a pre-push hook
node skills/security-audit/scripts/check.mjs .

# Specify stack explicitly (unrelated rules report N/A)
node skills/security-audit/scripts/check.mjs . --stack=nextjs
```

---

## 📊 Rule Catalog (`data/security-checklist.csv`)

34 verifiable rules across 8 sections:

| Section | Count | Rule Range |
| :--- | :---: | :--- |
| I. Keys and Database | 7 | `SEC-01…07` |
| II. Authorization and Admin | 7 | `SEC-08…14` |
| III. Attacks and Input | 6 | `SEC-15…20` |
| IV. API and Files | 6 | `SEC-21…24, 31, 32` |
| V. Production Hygiene | 4 | `SEC-25…27, 33` |
| VI. Payments and Integrations | 2 | `SEC-28, 29` |
| VII. Access Control (IDOR) | 1 | `SEC-30` |
| VIII. Personal Data (152-FZ) | 1 | `SEC-34` |

Each row provides `Rule Title`, `Rule`, `How to Verify`, and `Failure Severity`.

---

## 🛡️ Trust Boundaries and `NEEDS_VALIDATION`

1. **Require a reachable attack path.** Mark a finding `FAIL` only when untrusted input bypasses a guard to impact a resource. Drop unreachable theoretical warnings.
2. **Use `NEEDS_VALIDATION` for external infrastructure.** If protection depends on WAF, reverse proxies, or cloud settings outside code, avoid guessing. Record `NEEDS_VALIDATION` without severity and state how to verify it.
3. **Check modern attack vectors explicitly.** Test SSRF via redirects and cloud metadata IP `169.254.169.254`. Check LLM tool inputs for prompt injection and verify GitHub Actions pin exact commit SHAs.

---

## 🚦 Exit Criteria

1. Every one of the 34 rules holds `PASS`, `N/A`, `NEEDS_VALIDATION`, or `FAIL` with a fix plan.
2. Zero Blocker rules remain in `FAIL` status.
3. Save the Before/After security report alongside the project.

---

## 🤝 Related Skills

* `persuade-landing` — audits lead-capture landing forms and privacy links.
* `frontend-craft` — enforces server-backed validation and safe error states.
* `skill-forge` — maintains collection integrity and schema validation.
* `web-ultimate-builder` — embeds matching security gates in module `09-security-and-prelaunch.md`.
