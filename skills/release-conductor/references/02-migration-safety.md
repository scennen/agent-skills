# Module 02: Live Schema Migrations (expand-contract)

Changing names, types, or constraints happens in three phases only. Never "ALTER + forget".

## Phases

1. **Expand:** add the new thing (column/table/index); old code keeps working.
2. **Migrate:** dual-write or backfill; move reads to the new one; feature flag switch.
3. **Contract:** remove the old thing in a separate release after confirmation.

## Rules

- Every DDL migration is applicable and reversible; a down script is mandatory.
- Backup or snapshot before phase 1 in prod; verify restore.
- New NOT NULL: nullable + backfill first, constraint second.
- Indexes: `CONCURRENTLY` where the DBMS supports it.
- Never touch data without an explicit plan and fallback path.

## Pre-Phase-1 Checklist

- [ ] Apply time < release window (verified on a copy).
- [ ] Phase 1 rollback rehearsed.
- [ ] Monitoring for migration errors and latency spikes.
