# Module 03: Runbooks and Postmortems

## Runbook (One Per Common Failure)

Structure: **trigger** (what broke) → **symptoms** (where it shows) → **immediate actions** (5 steps). Then add **escalation** (who and when) and **post-recovery** (what to record). Fit it on one screen using `templates/runbook.md`.

Top 5 for most services: 5xx spike, latency spike, DB failure, external API/gateway failure, and growing message queue.

## Postmortem (Blameless)

1. Facts: timeline of what happened and when.
2. Impact: who and what suffered (users, revenue, data).
3. Root cause: systemic, not human ("deploy without migration" → "no compatibility check in release gate").
4. What worked and what did not: detection, response, and recovery.
5. Action items: 3–5 concrete items with owners and dates. Put at least one in CI or release gates.

Rule: every postmortem ends with at least one verified change to code or process.
