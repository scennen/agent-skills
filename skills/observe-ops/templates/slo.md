# SLO: <service> — <period>

| Target | SLI | Goal | Rationale |
| :--- | :--- | :--- | :--- |
| Availability | success ratio | 99.9% | <key user path> |
| Latency | p95 | <ms> | <user expectation> |
| Domain error rate | failure rate <domain> | <%> | <cost of failure> |

## Error Budget

- Period budget: <N> requests or minutes
- Period burn: <N> · Status: within budget / exhausted
- Decision: <continue features / freeze and stabilize>
