# 03. Идемпотентность и обработка вебхуков (Idempotency)

## 🔄 Защита от повторных списаний и дубликатов

1. **Заголовок `Idempotency-Key` для мутаций:**
   * Все клиенты обязаны передавать уникальный UUID в заголовке `Idempotency-Key` при создании заказов и платежей.

2. **Таблица обработанных событий:**
   ```sql
   CREATE TABLE processed_events (
     event_id TEXT PRIMARY KEY,
     processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
   );
   ```

3. **Идемпотентная обработка вебхуков платежных систем:**
   ```javascript
   // Внутри транзакции
   const { rowCount } = await tx.query(
     'INSERT INTO processed_events(event_id) VALUES($1) ON CONFLICT DO NOTHING',
     [event.id]
   );

   if (rowCount === 0) {
     // Повторное событие — немедленно подтверждаем статус 200 OK без повторной обработки
     return res.sendStatus(200);
   }

   await applyPayment(tx, event);
   ```
