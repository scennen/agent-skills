# Module 02: Roles of Logs, Metrics, and Traces

## The Three Pillars and Their Boundaries

| Pillar | Answers | Do Not Confuse With |
| :--- | :--- | :--- |
| Logs (structured JSON) | "What happened in this exact request?" | Metrics: logs are expensive; do not aggregate them |
| Metrics (RED/USE) | "What is happening overall right now?" | Traces: metrics do not explain a single request |
| Traces (distributed) | "Where in the call chain is latency?" | Logs: a trace is a call graph, not an event log |

## Minimum Discipline

- Logs: `level`, `msg`, `request_id`, `user/tenant` (no PII!), and duration. Never log secrets or request bodies.
- Metrics: RED (Rate, Errors, Duration) for APIs; USE (Utilization, Saturation, Errors) for resources.
- Traces: end-to-end `trace_id`. Sample 100% of errors and 1–10% of successful requests.

## Anti-Patterns

- "Log everything at info" — creates noise and cost. Keep `warn` and `error` meaningful.
- Metrics without an owner or decision — delete them or bind them to an alert.
- PII or secrets in logs — a security incident, not an implementation detail.
