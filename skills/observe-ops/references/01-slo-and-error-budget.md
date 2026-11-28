# Module 01: SLO and Error Budget

## Picking SLOs (2–4 per Service)

1. **Availability:** ratio of successful requests to a key operation (not all endpoints equally).
2. **Latency:** p95 of the key user path (login → action → result).
3. **Domain error rate:** payments, exports, and webhooks tracked separately from static assets.
4. **Data freshness** (if applicable): delay from ingest to UI visibility.

Rule: SLOs measure user experience, not internals. "CPU < 80%" is not an SLO.

## Error Budget

- Budget = (1 − target) × requests in window (e.g., 99.9% → 0.1% error budget over 30 days).
- Burned > 50% of budget in a cycle → freeze features and ship only stability fixes until recovery.
- Budget tightens with the target: you cannot raise SLA without adding engineering time.

## Practice

- Show SLOs on the product owner's dashboard, not only to engineers.
- Run an error budget retro at the end of each cycle (what burned budget and what we change).
