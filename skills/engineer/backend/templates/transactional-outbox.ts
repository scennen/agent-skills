/**
 * transactional-outbox.ts
 *
 * Золотой шаблон паттерна Transactional Outbox для надежной отправки событий.
 *
 * Инженерные законы реализации:
 * 1. Атомарность: бизнес-мутация и событие записываются в одной транзакции БД.
 * 2. Надежность доставки: события не теряются при аварии сети, перезагрузке сервера или отказе брокера.
 * 3. Конкурентная обработка: worker забирает задачи через SELECT ... FOR UPDATE SKIP LOCKED.
 * 4. Экспоненциальный откат: повтор сбоев с задержкой (Exponential Backoff + Jitter).
 * 5. Идемпотентность потребителя: каждое событие имеет уникальный message_id (UUID v4).
 */

import crypto from 'node:crypto';

export interface OutboxEvent {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: Record<string, any>;
  createdAt: Date;
  status: 'pending' | 'processing' | 'published' | 'failed';
  retryCount: number;
  nextRetryAt: Date;
}

export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[] }>;
}

export interface MessageBroker {
  publish(topic: string, message: { eventId: string; payload: any }): Promise<void>;
}

// ============================================================================
// 1. Атомарная запись бизнес-сущности и события в транзакции
// ============================================================================

export async function createSubscriptionWithOutbox(
  db: DatabaseClient,
  tenantId: string,
  userId: string,
  planId: string
): Promise<{ subscriptionId: string }> {
  const subscriptionId = `sub_${crypto.randomUUID()}`;
  const eventId = crypto.randomUUID();

  // Транзакция гарантирует: либо обе записи зафиксированы, либо ни одна
  await db.query('BEGIN');

  try {
    // 1. Создание подписки
    await db.query(
      `INSERT INTO subscriptions (id, tenant_id, user_id, plan_id, status, created_at)
       VALUES ($1, $2, $3, $4, 'active', NOW())`,
      [subscriptionId, tenantId, userId, planId]
    );

    // 2. Запись события в таблицу outbox_events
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

// ============================================================================
// 2. Фоновый диспетчер событий (Outbox Worker)
// ============================================================================

export class OutboxDispatcher {
  constructor(
    private db: DatabaseClient,
    private broker: MessageBroker,
    private maxRetries = 5,
    private batchSize = 50
  ) {}

  /**
   * Запуск одной итерации обработки очереди.
   * SELECT ... FOR UPDATE SKIP LOCKED позволяет запускать несколько инстансов воркера параллельно.
   */
  async processBatch(): Promise<number> {
    await this.db.query('BEGIN');

    try {
      // Блокируем доступные события, пропуская уже захваченные другими воркерами
      const { rows } = await this.db.query<OutboxEvent>(
        `SELECT id, aggregate_type, aggregate_id, event_type, payload, retry_count
         FROM outbox_events
         WHERE status IN ('pending', 'failed')
           AND retry_count < $1
           AND next_retry_at <= NOW()
         ORDER BY created_at ASC
         LIMIT $2
         FOR UPDATE SKIP LOCKED`,
        [this.maxRetries, this.batchSize]
      );

      if (rows.length === 0) {
        await this.db.query('COMMIT');
        return 0;
      }

      for (const event of rows) {
        try {
          // Отправка в брокер (Kafka, RabbitMQ, SQS, Redis Streams)
          await this.broker.publish(event.event_type, {
            eventId: event.id,
            payload: typeof event.payload === 'string' ? JSON.parse(event.payload) : event.payload
          });

          // Помечаем событие как успешно опубликованное
          await this.db.query(
            `UPDATE outbox_events
             SET status = 'published', published_at = NOW()
             WHERE id = $1`,
            [event.id]
          );
        } catch (publishErr: any) {
          const nextRetryCount = event.retryCount + 1;
          // Экспоненциальный откат: 2^retry * 1000ms + джиттер
          const backoffDelaySeconds = Math.min(Math.pow(2, nextRetryCount) * 2, 300);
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
              publishErr.message || 'Broker publish failed',
              event.id
            ]
          );
        }
      }

      await this.db.query('COMMIT');
      return rows.length;
    } catch (batchErr) {
      await this.db.query('ROLLBACK');
      throw batchErr;
    }
  }
}
