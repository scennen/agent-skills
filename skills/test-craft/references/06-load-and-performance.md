# Module 06: Load Testing

## Load Profiles

| Profile | What we do | Question |
| :--- | :--- | :--- |
| Smoke | 1–5 VU, 1–2 min (`load-check.mjs`) | "Is it alive? Is latency normal?" |
| Load | Expected peak 10–30 min | "Do we sustain target load?" |
| Stress | Gradual ramp until failure | "Where is the wall and what breaks?" |
| Spike | Sudden ×10 burst | "Do we survive deploy-day/launch?" |
| Soak | Long average 2–8 h | "Leaks, pools, degradation over time?" |

## Metrics and Thresholds

- **RPS/throughput, p50/p95/p99, error rate, saturation** (CPU/memory/DB pool).
- Default baseline thresholds: p95 ≤ 2 s, error rate ≤ 5% (smoke); for prod, use service SLO.
- Always compare against **baseline** (previous release), not "feels fast enough".

## Tools

- Full-featured: **k6**, **autocannon**, **wrk/vegeta** (external, installed separately).
- Built-in probe: `scripts/load-check.mjs` — zero-dep smoke: RPS, p50/p95/p99, status codes; refuses third-party prod without `--allow-prod`.

## Run Safety (R2)

- Load on third-party prod — only with written owner consent and an agreed window.
- Staging run — with the same data schema and config, otherwise results are useless.
- Monitoring during the run (`observe-ops`): otherwise failures go unnoticed despite having a report.

## Post-Run Protocol

1. Numbers: RPS/p95/error → "release vs baseline" table.
2. Saturation found → culprit layer (DB/app/network) + plan (index? cache? pool? limit?).
3. SLO violation → block release (`release-conductor` gate).
