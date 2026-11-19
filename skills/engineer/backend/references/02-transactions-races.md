# 02. Транзакции и состояния гонки (Transactions & Concurrency)

## ⚖️ Защита баланса и складских остатков

1. **Блокировка строк `SELECT ... FOR UPDATE`:**
   * При списании баланса или резервировании товара обязательно блокируйте строку сущности внутри транзакции:
     ```sql
     BEGIN;
     SELECT balance FROM user_wallets WHERE user_id = $1 FOR UPDATE;
     -- Проверка достаточности средств
     UPDATE user_wallets SET balance = balance - $2 WHERE user_id = $1;
     COMMIT;
     ```

2. **Защитные ограничения на уровне СУБД (CHECK Constraints):**
   * Всегда добавляйте ограничение неотрицательности в саму таблицу:
     ```sql
     ALTER TABLE user_wallets ADD CONSTRAINT chk_positive_balance CHECK (balance >= 0);
     ```

3. **Оптимистичные блокировки (Optimistic Concurrency Control):**
   * Добавляйте колонку `version INT NOT NULL DEFAULT 1` к редактируемым сущностям.
   * Обновляйте с проверкой версии:
     ```sql
     UPDATE documents
     SET title = $1, content = $2, version = version + 1
     WHERE id = $3 AND version = $4;
     ```
   * Если затронуто 0 строк, возвращайте `409 Conflict`.
