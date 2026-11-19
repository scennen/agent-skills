# 06. Фоновые очереди и паттерн Transactional Outbox (Jobs & Timeouts)

## ⏳ Надежная обработка асинхронных задач

1. **Никаких тяжелых операций в HTTP-потоке:**
   * Отправка писем, генерация PDF и вызовы внешних API не должны блокировать ответ пользователю.
   * Контроллер сохраняет задачу и возвращает ответ за < 100ms.

2. **Паттерн Transactional Outbox:**
   * Сохраняйте событие в таблицу `outbox_events` в одной транзакции с бизнес-данными:
     ```sql
     BEGIN;
     INSERT INTO orders (id, total) VALUES ($1, $2);
     INSERT INTO outbox_events (aggregate_id, event_type, payload)
     VALUES ($1, 'order.created', $3);
     COMMIT;
     ```

3. **Фоновый обработчик с `FOR UPDATE SKIP LOCKED`:**
   * Конкурентные воркеры забирают события без взаимных блокировок:
     ```sql
     SELECT id, payload
     FROM outbox_events
     WHERE status = 'pending'
     ORDER BY created_at ASC
     LIMIT 10
     FOR UPDATE SKIP LOCKED;
     ```
