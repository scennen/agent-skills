# Double Audit: Do vs Facts, Don't vs Bans

Run the audit in two phases. Phase 1 gathers verifiable project facts. Phase 2 tests those facts against every banned pattern.

---

## Phase 1: Do — What Exists Today

List verified project facts per section. Support every fact with a file path, command, or tool output.

| Section | Evidence to Gather |
| :--- | :--- |
| I. Keys and Database | Secret inventory and storage locations, DB schema, RLS status per table |
| II. Authorization and Admin | Auth-protected endpoints, admin routes, session cookie attributes |
| III. Attacks and Input | All entry points: HTML forms, query params, and file upload handlers |
| IV. API and Files | CORS origin list, security headers, CSP, and magic-byte validation |
| V. Production Hygiene | Build mode, stack traces, dependency audit, and Git commit history |
| VI–VIII. Payments, IDOR, 152-FZ | Webhook HMAC verification, rate limits, ownership checks, and consent links |

---

## Phase 2: Don't — Check All 34 Bans

Evaluate all 34 rules in `data/security-checklist.csv` sequentially. Record three fields per rule:

1. **Status:** `PASS`, `FAIL`, `N/A`, or `NEEDS_VALIDATION`.
2. **Evidence:** File path or command output proving the status.
3. **Remediation plan:** Exact change required whenever status is `FAIL`.

```bash
# 1. Scan full Git history for leaked secrets
gitleaks detect --source . --verbose
# Or: trufflehog git file://.

# 2. Run static vulnerability analysis
semgrep scan --config auto

# 3. Audit dependencies for known CVEs
npm audit --audit-level=high

# 4. Scan client bundles for secret patterns
grep -RInE "apiKey|sk-|Bearer [A-Za-z0-9]" src/ --exclude-dir=node_modules
```

---

## Recording Rules

1. Mark a rule `FAIL` if the vulnerability still exists in code, even when a fix is in progress.
2. Never record `PASS` without direct evidence.
3. Any Blocker rule in `FAIL` blocks production release.
4. Never paste raw secret values into reports; mask token strings before saving.
