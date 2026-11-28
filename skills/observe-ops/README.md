# Observe Ops: A Service Lives Only While You See It

> SLOs, instrumentation, noise-free alerts, runbooks, and blameless postmortems.

## When to Activate

1. "Set up monitoring" or "what should we monitor in prod".
2. "Alerts fire for nothing / nobody looks at them".
3. "Write a runbook for X" or "write a postmortem after an incident".
4. Before and after releasing R2 changes (together with `release-conductor`).

## Focus

A release without observability is a launch without brakes. This skill builds a minimal, sufficient visibility system: 2–4 SLOs, role-based logs/metrics/traces, symptom alerts with runbooks, and blameless incident reviews.

## What Is Inside

* `references/01-slo-and-error-budget.md` — how to pick SLOs and calculate error budgets.
* `references/02-instrumentation.md` — roles of logs, metrics, and traces.
* `references/03-runbooks-and-postmortems.md` — runbooks for common failures and postmortem format.
* `templates/runbook.md`, `templates/postmortem.md`, `templates/slo.md` — standard artifacts.

## Role in the Development Cycle

The final link after release: `release-conductor` ships, and `observe-ops` watches and decides whether to continue, stop, or roll back. It connects to stage 6 of `intent-pipeline`.

## Related Skills

| Neighbor | Role |
| :--- | :--- |
| `intent-pipeline` | Stage 6: measurement → operations. |
| `release-conductor` | Post-release observation window and stop rules. |
| `security-audit` | Anomalies as security signals. |
| `backend-craft` | Sources of hidden data desynchronization. |
