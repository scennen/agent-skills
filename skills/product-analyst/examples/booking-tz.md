# Example: Spec — "Svobodno" Meeting Room Booking (Fictional)

> Fictional example. Facts, names, and numbers are for illustration.

## Context and Goal

Teams lose 15–20 minutes coordinating meeting rooms. Internal service "Svobodno": pick place and time in two clicks, no chat.

## Success Metrics (Excerpt)

| Metric | Baseline | Target | Continue | Pivot | Kill |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Completed bookings | 40% (manual process) | 70% | ≥60% | simplify flow | <45% |
| Repeat bookings in 30 days | — | ≥50% | ≥40% | notify/remind | <25% |
| Empty "lost" slots | 30% | ≤15% | ≤20% | release logic | >25% |

Dictionary: `booking_created`, `booking_cancelled`, `room_freed`, `reminder_sent`.

## Requirements (Excerpt)

| ID | Type | Requirement | Acceptance Criterion | Priority |
| :--- | :--- | :--- | :--- | :--- |
| FR-01 | FR | System shows available rooms for the selected slot | After selecting date/time, list renders in ≤ 300 ms; availability is current | Must |
| FR-02 | FR | Two-click booking from calendar (Outlook/Google) | Event created, participants invited, room link included in invite | Must |
| NFR-01 | NFR | 99.5% availability during business hours | SLO monitoring; downtime > 10 min/month is an incident | Must |
| NFR-02 | NFR | Calendar data stays inside the perimeter | Sync via corporate gateway; tokens are not stored | Must |

## Roadmap (Excerpt)

**Now (November):** goal "live pilot with 2 teams"; exit — ≥60% completed bookings and ≤20% lost slots. Kill — below thresholds for 3 consecutive weeks.
**Next:** 10-minute reminders; badge access integration (if Now succeeds).
**Later (candidates):** automatic release on no-show; floor utilization analytics.
