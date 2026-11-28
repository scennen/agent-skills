---
name: observe-ops
version: 1.0.0
description: >-
  Operations and observability skill for live services: SLOs and error budgets,
  structured logs/metrics/traces, noise-free alert sources, runbook templates
  for common failures, and blameless postmortems. Extends stage 6 of
  intent-pipeline from "metrics recorded" to "what to watch, who is on call,
  when and how to roll back". Activates for tasks: "set up monitoring", "what
  to monitor", "noisy alerts", "write a runbook", "after an incident",
  "postmortem".
---

# Observe Ops: A Service Lives Only While You See It

This skill answers one question: **what will we see first when prod breaks, and what will we do?** It does not write features or fix code. It builds visibility and incident response.

---

## 🚫 Anti-Manifesto (What This Skill Forbids)

1. ❌ "Metrics just for charts": dashboards with no decisions behind them.
   * **Instead:** Tie every metric to an action (alert → runbook → decision).
2. ❌ Alerts that everyone ignores.
   * **Instead:** Set thresholds by SLO and error budget. Alert noise is a defect, not normal.
3. ❌ Postmortems that punish individuals.
   * **Instead:** Analyze the system and conditions. Responsibility belongs to the process, not a person.
4. ❌ Using logs where metrics belong (and vice versa), or traces without context.
   * **Instead:** Give the three pillars clear roles (see `references/02-instrumentation.md`).
5. ❌ "Launch and see": a release is not complete without SLOs and an observation window.

**Law of the skill:** Observability without action is an archive, not operations.

---

## 🧭 Protocol (6 Steps)

| Step | Action | Helper |
| :--- | :--- | :--- |
| 1 | **Passport:** R2 zones (prod, payments, data) are top SLO candidates | `intent-pipeline` |
| 2 | **SLO:** 2–4 targets (availability, latency, key path) + error budget | [references/01-slo-and-error-budget.md](references/01-slo-and-error-budget.md) |
| 3 | **Instrumentation:** logs, metrics, and traces by role, not "log everything" | [references/02-instrumentation.md](references/02-instrumentation.md) |
| 4 | **Alerts:** symptoms > causes; every alert has a runbook and owner | [references/03-runbooks-and-postmortems.md](references/03-runbooks-and-postmortems.md) |
| 5 | **Procedures:** runbooks for top 5 failures; rehearse rollback | [templates/runbook.md](templates/runbook.md) |
| 6 | **Postmortem:** after every SEV2+ incident, run a blameless review | [templates/postmortem.md](templates/postmortem.md) |

---

## 📊 Default SLOs (Starting Point)

| Target | SLI | Goal |
| :--- | :--- | :--- |
| API availability | 2xx/5xx ratio over 30 days | 99.9% (or per contract) |
| Key path latency | p95 | < 800 ms (per product) |
| Payment errors | failure rate | < 1% when gateways are healthy |

Error budget: when budget runs low, freeze features and focus on stability until recovery.

---

## 🤝 Related Skills

* `intent-pipeline` — stage 6 (Measurement): `observe-ops` turns "metrics logged" into "the system sees itself".
* `release-conductor` — 30-minute post-release window: traffic, errors, and rollback stop rule.
* `security-audit` — access anomalies and leaks as part of observability.
* `backend-craft` — idempotency and transactions: sources of hidden data desyncs.
