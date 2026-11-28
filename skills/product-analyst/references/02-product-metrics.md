# Module 02: Product Metrics — What We Measure and Why

## Metric Tree

1. **Revenue/value:** LTV, MRR/ARR, paying share (for paid), active base (for free).
2. **Retention:** Retention (D1/D7/D30), repeat purchase/visit, logo churn.
3. **Funnel:** visitor → activation → key action → payment conversion; drop-off at each step.
4. **Acquisition economics:** CAC by channel, payback period; LTV/CAC ≥ 3 is a mature bar.
5. **Loyalty:** NPS/CSAT by event (after payment/support/delivery).
6. **Quality:** user errors, time to resolution (support), scenario completion rate.

## Rules for Choosing 3–5 Success Metrics

- Every metric ties to a decision: **Continue / Pivot / Scale / Kill**.
- A metric must be a *lever*: team work can move it, not luck.
- Leading (early: 7-day activation) + lagging (LTV) — always a pair.
- Event dictionary in `object_action` notation (`plan_selected`, `payment_succeeded`) — format and rules: [object-action.md](object-action.md). Otherwise analytics will not reconcile.

## Formulas (Cheat Sheet)

- Retention(N) = active on day N / active on day 0 (cohort by first activation).
- CAC = acquisition spend for period / new customers for period.
- LTV = ARPU per customer / monthly churn (with constant churn: LTV ≈ ARPU / churn).
- NPS = % promoters (9–10) − % detractors (0–6).

## "Metric → Decision" (Example Table)

| Metric | Baseline | Target | Continue | Pivot | Kill |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 7-day activation | 15% | 30% | ≥25% | change segment/offer | <20% |
| Retention D30 | 8% | 15% | ≥12% | channels/offer value | <10% |
| Post-payment NPS | — | ≥30 | ≥30 | product/onboarding | <10 |

Metrics without decision thresholds are decoration, not management.
