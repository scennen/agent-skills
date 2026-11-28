# Module 04: Zone Checklists

## Data (Migrations)

- [ ] DDL is reversible or has an expand-contract plan
- [ ] `NOT NULL` only with `DEFAULT` or a backfill step
- [ ] RLS/policies on new tables (private by default)
- [ ] Indexes for new queries; `EXPLAIN` on hot path
- [ ] Locking migration scheduled off-peak with rollback window

## Authorization

- [ ] Permission check on server entry for every object
- [ ] No IDOR: object fetched by id AND owner check
- [ ] Role escalation via params/body blocked
- [ ] Secrets never reach logs or responses

## Payments

- [ ] Money in integer units; no `float`
- [ ] Mutations are idempotent (key or unique constraint)
- [ ] Webhooks: signature check and replay protection
- [ ] Amount verified on server, never trusted from client
- [ ] Refunds/failures perform full state compensation

## Concurrency

- [ ] Read-modify-write inside transaction or lock
- [ ] Double submit impossible (idempotency / UI disable / uniqueness)
- [ ] Timeouts and cancellations leave no partial records
- [ ] Cache invalidations tied to writes

## Contracts

- [ ] Response does not narrow field types; nothing removed without version
- [ ] Errors use stable format; codes documented
- [ ] Consumers (other services/clients) listed in PR description
