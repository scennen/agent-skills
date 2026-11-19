# 05. Запросы, пагинация и проблема N+1 (Queries & Keyset Pagination)

## ⚡ Оптимизация чтения больших объемов данных

1. **Запрет `OFFSET` для больших таблиц:**
   * Смещение `OFFSET 50000` сканирует и отбрасывает 50000 строк в памяти СУБД.
   * Применяйте курсорную (Keyset) пагинацию:
     ```sql
     SELECT id, title, amount, created_at
     FROM transactions
     WHERE (created_at, id) < ($1, $2)
     ORDER BY created_at DESC, id DESC
     LIMIT 50;
     ```

2. **Предотвращение проблемы N+1 запросов:**
   * Запрещено обращаться к базе данных внутри цикла:
     ```typescript
     // ПЛОХО (N+1 сетевых запросов)
     for (const order of orders) {
       order.items = await db.query('SELECT * FROM items WHERE order_id = $1', [order.id]);
     }

     // ПРАВИЛЬНО (1 пакетный запрос)
     const orderIds = orders.map(o => o.id);
     const items = await db.query('SELECT * FROM items WHERE order_id = ANY($1)', [orderIds]);
     ```
