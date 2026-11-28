# 06. Background Jobs and the Transactional Outbox Pattern

## ⏳ Reliable Asynchronous Processing

1. **Keep slow work out of HTTP handlers:**
   * Never block user responses on email delivery, PDF rendering, or external API calls.
   * Persist the job record and return an HTTP response in under 100ms.

2. **Use the Transactional Outbox pattern:**
   * Write the domain mutation and its `outbox_events` row inside one atomic database transaction:
     ```sql
     BEGIN;
     INSERT INTO orders (id, total) VALUES ($1, $2);
     INSERT INTO outbox_events (aggregate_id, event_type, payload)
     VALUES ($1, 'order.created', $3);
     COMMIT;
     ```

3. **Claim worker jobs with `FOR UPDATE SKIP LOCKED`:**
   * Let concurrent workers claim pending batches without blocking each other:
     ```sql
     SELECT id, payload
     FROM outbox_events
     WHERE status = 'pending'
     ORDER BY created_at ASC
     LIMIT 10
     FOR UPDATE SKIP LOCKED;
     ```
