# Module 02: Licenses and Lockfile

## Lockfile — Law of Reproducibility

- One package manager per repository; mixing npm/yarn/pnpm is forbidden.
- Commit the lockfile; root/workspace drift is an audit finding.
- A diff touching only the lockfile without `package.json` comes from transitive packages: gates must catch this.

## Licenses

- A project without an explicit allowed-license list carries default legal risk.
- Minimal safe set for SaaS: MIT, ISC, BSD-2/3, Apache-2.0 (confirm with owner!).
- GPL/AGPL/SSPL — only with explicit owner approval and clear obligations.
- Procedure: `npx license-checker --summary` (or equivalent) → list → decision per package.

## What to Record

- Full license snapshot in the report (date, command, result).
- Approved exceptions in `docs/legal/licenses.md`.
