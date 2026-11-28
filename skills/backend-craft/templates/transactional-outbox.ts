/**
 * transactional-outbox.ts
 *
 * Reference Transactional Outbox implementation for reliable event publishing.
 *
 * Engineering laws enforced:
 * 1. Atomicity: domain state change and outbox row commit in the same DB transaction.
 * 2. DB-network decoupling: SKIP LOCKED batch claim commits BEFORE calling the message broker.
 * 3. Exponential backoff with jitter and bounded retry limit.
 * 4. Consumer idempotency: every event carries a unique UUID v4 eventId.
 */

import crypto from 'node:crypto';

export interface OutboxRow {
  id: string;
  aggregate_type: string;
  aggregate_id: string;
  event_type: string;
  payload: string | Record<string, any>;
  retry_count: number;
}

export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[] }>;
}

export interface MessageBroker {
  publish(topic: string, message: { eventId: string; payload: any }): Promise<void>;
}

export async function createSubscriptionWithOutbox(
  db: DatabaseClient,
  tenantId: string,
  userId: string,
  planId: string
): Promise<{ subscriptionId: string }> {
  const subscriptionId = `sub_${crypto.randomUUID()}`;
  const eventId = crypto.randomUUID();

  await db.query('BEGIN');

  try {
    await db.query(
      `INSERT INTO subscriptions (id, tenant_id, user_id, plan_id, status, created_at)
       VALUES ($1, $2, $3, $4, 'active', NOW())`,
      [subscriptionId, tenantId, userId, planId]
    );

    const eventPayload = {
      subscriptionId,
      tenantId,
      userId,
      planId,
      timestamp: new Date().toISOString()
    };

    await db.query(
      `INSERT INTO outbox_events (id, aggregate_type, aggregate_id, event_type, payload, status, retry_count, next_retry_at, created_at)
       VALUES ($1, 'subscription', $2, 'subscription.created', $3, 'pending', 0, NOW(), NOW())`,
      [eventId, subscriptionId, JSON.stringify(eventPayload)]
    );

    await db.query('COMMIT');
    return { subscriptionId };
  } catch (err) {
    await db.query('ROLLBACK');
    throw err;
  }
}

export class OutboxDispatcher {
  private db: DatabaseClient;
  private broker: MessageBroker;
  private maxRetries: number;
  private batchSize: number;

  constructor(
    db: DatabaseClient,
    broker: MessageBroker,
    maxRetries = 5,
    batchSize = 50
  ) {
    this.db = db;
    this.broker = broker;
    this.maxRetries = maxRetries;
    this.batchSize = batchSize;
  }

  async processBatch(): Promise<number> {
    // Step 1: Short transaction claims a batch and marks rows 'processing' immediately
    let claimedEvents: OutboxRow[] = [];
    await this.db.query('BEGIN');

    try {
      const { rows } = await this.db.query<OutboxRow>(
        `SELECT id, aggregate_type, aggregate_id, event_type, payload, retry_count
         FROM outbox_events
         WHERE status = 'pending'
           AND retry_count < $1
           AND next_retry_at <= NOW()
         ORDER BY created_at ASC
         LIMIT $2
         FOR UPDATE SKIP LOCKED`,
        [this.maxRetries, this.batchSize]
      );

      if (rows.length > 0) {
        await this.db.query(
          `UPDATE outbox_events
           SET status = 'processing', updated_at = NOW()
           WHERE id = ANY($1)`,
          [rows.map(r => r.id)]
        );
      }

      await this.db.query('COMMIT');
      claimedEvents = rows;
    } catch (claimErr) {
      await this.db.query('ROLLBACK');
      throw claimErr;
    }

    if (claimedEvents.length === 0) return 0;

    // Step 2: Publish to broker outside the DB transaction so locks and connections stay free
    for (const event of claimedEvents) {
      try {
        const parsedPayload = typeof event.payload === 'string'
          ? JSON.parse(event.payload)
          : event.payload;

        await this.broker.publish(event.event_type, {
          eventId: event.id,
          payload: parsedPayload
        });

        await this.db.query(
          `UPDATE outbox_events
           SET status = 'published', published_at = NOW()
           WHERE id = $1`,
          [event.id]
        );
      } catch (publishErr: any) {
        const nextRetryCount = (event.retry_count ?? 0) + 1;
        const baseSeconds = Math.min(Math.pow(2, nextRetryCount) * 2, 300);
        const jitterSeconds = Math.floor(Math.random() * Math.max(1, baseSeconds * 0.25));
        const backoffDelaySeconds = baseSeconds + jitterSeconds;
        const isDeadLetter = nextRetryCount >= this.maxRetries;

        await this.db.query(
          `UPDATE outbox_events
           SET status = $1,
               retry_count = $2,
               next_retry_at = NOW() + ($3 || ' seconds')::INTERVAL,
               last_error = $4
           WHERE id = $5`,
          [
            isDeadLetter ? 'failed' : 'pending',
            nextRetryCount,
            backoffDelaySeconds,
            String(publishErr?.message || 'Broker publish failed').slice(0, 500),
            event.id
          ]
        );
      }
    }

    return claimedEvents.length;
  }
}
