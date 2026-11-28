# Module 03: Release Notes and Rollback Plan

## Release Notes Format

1. **What:** list of changes in plain language (no ticket codes instead of meaning).
2. **Why:** user value or risk reason.
3. **Migration:** data/config steps; who runs them and when.
4. **Rollback:** exact command/procedure; RPO/RTO; "roll back now" criteria.
5. **Compatibility:** API/clients/integrations; deprecation window.

## Rollback Criteria (Stop Rule)

- 5xx errors grew > 2× baseline in the first 30 minutes.
- Key conversion (checkout/login) dropped > 20% from baseline.
- Any R2 incident (payments/auth/data) — roll back immediately, investigate after.

## Rollback Order

1. Stop rollout (traffic/feature flag).
2. Revert artifact (previous image/bundle version).
3. If a phase-1 migration ran — revert DDL using the down script.
4. Confirm metric recovery; write a postmortem (`observe-ops`).
