# Release <version> — <date>

## What

- <change 1>

## Why

- <value/reason>

## Migration

- [ ] <step 1> — executor: <who>, window: <when>

## Rollback

- Rollback triggers: <5xx errors ×2 / conversion −20% / any R2 incident>
- Procedure: <command/steps> · RPO: <…> · RTO: <…>

## Compatibility

- API: <no changes / deprecation window until …>
- Clients: <…>

## Gates

- [ ] release-check.mjs green · [ ] test-craft gates · [ ] security-audit (if R2)
