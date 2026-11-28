# Security Audit: Pre-Release Project Gate

> Audits projects against 34 verifiable security rules and produces a Before/After report. Trigger on "check security", "run security audit", or "is this safe to ship".

## Skill Focus

`web-ultimate-builder` embeds security rules inside module 09 of its full pipeline. This skill packages them standalone with a 34-rule CSV checklist, severity tiers, and an automated CI scanner. It reports verified facts and fix plans without silently patching code.

## When to Activate

1. Running a pre-release security gate before shipping.
2. Auditing an existing codebase for vulnerabilities.
3. Reviewing forms, payment webhooks, auth flows, or admin panels.
4. Producing a structured Before/After security report for stakeholders.

## Directory Structure

```
security-audit/
├── SKILL.md                        # Manifest: audit protocol and severity tiers
├── README.md                       # This guide
├── references/
│   ├── 01-double-audit.md          # Two-phase audit: Do vs facts, Don't vs bans
│   └── 02-before-after-review.md   # Before/After report format
├── scripts/
│   └── check.mjs                   # CLI security scanner (exits 1 on blockers)
└── data/
    └── security-checklist.csv      # 34 rules: Rule, How to Verify, Severity
```

## Rule Catalog Overview

The catalog defines 34 rules across 8 sections.
Blocker rules halt release on client key leaks (`SEC-01`), exposed databases (`SEC-02`), and Git secrets (`SEC-03`).
They also block release on missing Postgres RLS (`SEC-06`), client auth (`SEC-08`), and unhashed passwords (`SEC-14`).
Server pricing (`SEC-15`), raw SQL (`SEC-18`), webhook signatures (`SEC-28`), and IDOR guards (`SEC-30`) are mandatory too.
Finally, `npm audit` gates (`SEC-33`) and `152-FZ` consent links (`SEC-34`) block release on failure.

```bash
# Run automated pre-release security scanner
node skills/security-audit/scripts/check.mjs . --stack=nextjs
```

## Related Skills

| Sibling | Boundary |
| :--- | :--- |
| `persuade-landing` | Audits marketing pages containing signup or contact forms. |
| `frontend-craft` | Audits form validation and error handling in UI code. |
| `backend-craft` | Enforces RLS, Zod schemas, and server-side payment math. |
| `web-ultimate-builder` | Runs matching pre-launch rules inside pipeline module 09. |
| `skill-forge` | Validates CSV integrity and collection links. |

## Standards

Follows root `AGENTS.md` security rules and Craft Floor standards. Reports never print raw secrets; mask key values when citing locations.
