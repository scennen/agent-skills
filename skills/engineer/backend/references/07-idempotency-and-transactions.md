# Модуль 07: Идемпотентность мутаций и транзакции (Idempotency & Transactions)

Этот модуль определяет правила обработки мутаций данных, защиты от повторных списаний и управления транзакциями.

---

## 🔒 1. Закон идемпотентности мутаций (Idempotency-Key)

Сетевые сбои и повторные клики пользователей приводят к дублированию запросов.

1. **Заголовок `Idempotency-Key`:**
   * Все мутирующие эндпоинты (`POST`, `PATCH`, `DELETE`) принимают заголовок `Idempotency-Key`.
   * Если заголовок передан, сервер проверяет наличие ключа в таблице `idempotency_keys`.
   * Если запрос с таким ключом уже выполнен, сервер возвращает сохраненный ответ из базы данных.
2. **Атомарная фиксация ключа:**
   * Сервер регистрирует ключ в статусе `PROCESSING` внутри отдельной транзакции.
   * Если повторный запрос приходит во время обработки первого, сервер возвращает статус `409 Conflict`.
   * После успешного выполнения операции сервер сохраняет код ответа и тело ответа.
   * Ключи автоматически удаляются через 24 часа по индексу времени жизни (`expires_at`).

### Пример структуры таблицы `idempotency_keys`:
```sql
CREATE TABLE idempotency_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL,
  key text NOT NULL,
  request_hash text NOT NULL,
  status text NOT NULL CHECK (status IN ('PROCESSING', 'COMPLETED', 'FAILED')),
  response_code integer,
  response_body jsonb,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL
);

CREATE UNIQUE INDEX idx_idempotency_org_key ON idempotency_keys (org_id, key);
CREATE INDEX idx_idempotency_expires ON idempotency_keys (expires_at);
```

---

## ⚡ 2. Блокировки строк против гонок данных (Race Conditions)

Параллельные запросы к одному балансу могут привести к отрицательному значению (double-spending).

1. **Запрет чтения без блокировки:**
   * Никогда не проверяйте баланс в приложении перед отдельным запросом обновления (`UPDATE`).
   * Для изменения финансовых данных всегда используйте транзакцию с `SELECT ... FOR UPDATE`.
   * База данных блокирует строку до завершения транзакции.
2. **Атомарный декремент:**
   * Если возможно, выполняйте списание одним атомарным запросом с проверкой остатка:

```sql
-- Атомарное списание средств без состояния гонки
UPDATE accounts
SET balance = balance - :amount
WHERE id = :account_id AND balance >= :amount;
```

3. **Транзакционный Outbox (Transactional Outbox):**
   * Если операция порождает событие для шины сообщений, записывайте событие в таблицу `outbox`.
   * Запись в `outbox` происходит в той же транзакции базы данных, что и изменение сущности.
   * Отдельный фоновый процесс читает таблицу `outbox` и отправляет сообщения во внешнюю очередь.
