# Module 01: Requirements — FR, NFR, Prioritization, Conflicts

## Functional Requirements (FR)

System behavior: "the system must <action> when <condition>". Each FR has: unique ID (FR-01…), source (hypothesis/interview/regulation), acceptance criterion, owner. An FR without an acceptance criterion is a wish.

## Non-Functional Requirements (NFR)

| Category | Example Questions | Criterion |
| :--- | :--- | :--- |
| Performance | p95 response | < 300 ms on key path |
| Availability | uptime | 99.9% during peak hours |
| Reliability | RPO/RTO | RPO ≤ 5 min / RTO ≤ 30 min |
| Security | secrets, RLS, audit | secret leaks = 0; foreign data = 0 |
| Scale | peak users | ×3 of current without degradation |
| Compliance | 152-FZ, GDPR, localization | data in region; retention period defined |
| Usability | key tasks without training | scenario completion ≥ 80% (5-user test) |

NFRs carry MoSCoW priority alongside FRs — "somehow" does not exist.

## MoSCoW

- **Must:** no release without it (2–5 items max).
- **Should:** high value, but can wait one iteration.
- **Could:** nice to have; added if time remains.
- **Won't:** deliberate exclusions — in a separate spec section (protects against scope creep).

## Conflicts

Table: `Conflict ID | Requirement A | Requirement B | Source of Each | Decision | Decided By | Date`. The owner decides via `grill-me`; the agent never "reconciles" alone. An unresolved conflict blocks handoff to engineering.

## Traceability

Every requirement traces end-to-end: `FR-01 → US-2 → #T-14 (ticket) → test`. A break in any pair is a gap. Traceability check is part of `intent-pipeline` Stage 3/4 gate.
