/**
 * order-payment-flow.ts
 *
 * Золотой шаблон транзакционного заказа и оплаты с защитой от гонок и подмены цен.
 *
 * Инженерные законы реализации:
 * 1. Идемпотентность: обработка заголовка Idempotency-Key для предотвращения дублей.
 * 2. Серверный расчет цен: клиент передает ТОЛЬКО id товаров и количество. Цены берутся из БД.
 * 3. Блокировка строк: SELECT ... FOR UPDATE для защиты остатков от параллельных списаний.
 * 4. Вебхук Stripe/провайдера: проверка HMAC сигнатуры через crypto.timingSafeEqual.
 * 5. Контракт ошибок: возврат типизированных ошибок по стандарту RFC 7807.
 */

import crypto from 'node:crypto';

// ============================================================================
// 1. Интерфейсы и RFC 7807 контракт ошибок
// ============================================================================

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  invalid_params?: Array<{ name: string; reason: string }>;
}

export interface OrderItemInput {
  productId: string;
  quantity: number;
}

export interface CreateOrderRequest {
  idempotencyKey: string;
  userId: string;
  items: OrderItemInput[];
}

export interface OrderResult {
  orderId: string;
  totalAmountCents: number;
  currency: string;
  status: 'pending_payment' | 'paid' | 'failed';
}

// Заглушка интерфейса транзакционного клиента базы данных (PostgreSQL / pg / Prisma / Kysely)
export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[] }>;
}

// ============================================================================
// 2. Серверный расчет цен и оформление заказа в транзакции
// ============================================================================

export async function createOrder(
  db: DatabaseClient,
  req: CreateOrderRequest
): Promise<OrderResult | ProblemDetails> {
  const { idempotencyKey, userId, items } = req;

  // Валидация входных данных
  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    return {
      type: 'https://api.service.com/errors/invalid-request',
      title: 'Invalid Request',
      status: 400,
      detail: 'Заголовок Idempotency-Key обязателен для оформления заказа.',
      instance: `/orders`
    };
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return {
      type: 'https://api.service.com/errors/validation-failed',
      title: 'Validation Failed',
      status: 422,
      detail: 'В заказе должен присутствовать хотя бы один товар.',
      instance: `/orders`,
      invalid_params: [{ name: 'items', reason: 'Array must not be empty' }]
    };
  }

  // 1. Проверка ключа идемпотентности
  const existingKey = await db.query<{ response_body: string; status_code: number }>(
    `SELECT response_body, status_code FROM idempotency_keys WHERE key = $1 AND user_id = $2`,
    [idempotencyKey, userId]
  );

  if (existingKey.rows.length > 0) {
    // Возвращаем сохраненный ответ предыдущего вызова
    return JSON.parse(existingKey.rows[0].response_body) as OrderResult;
  }

  // 2. Начало транзакции
  await db.query('BEGIN');

  try {
    let totalCents = 0;
    const orderItemsToInsert: Array<{ productId: string; quantity: number; priceCents: number }> = [];

    for (const item of items) {
      if (item.quantity <= 0) {
        throw new Error(`Некорректное количество товара ${item.productId}`);
      }

      // КРИТИЧЕСКИ ВАЖНО: Блокировка строки SELECT ... FOR UPDATE предотвращает гонку остатков
      // Цены берутся СТРОГО из базы данных, клиентские цены игнорируются!
      const productRes = await db.query<{ id: string; price_cents: number; stock: number }>(
        `SELECT id, price_cents, stock FROM products WHERE id = $1 FOR UPDATE`,
        [item.productId]
      );

      if (productRes.rows.length === 0) {
        await db.query('ROLLBACK');
        return {
          type: 'https://api.service.com/errors/not-found',
          title: 'Product Not Found',
          status: 404,
          detail: `Товар с идентификатором ${item.productId} не найден в каталоге.`,
          instance: `/orders/products/${item.productId}`
        };
      }

      const product = productRes.rows[0];

      if (product.stock < item.quantity) {
        await db.query('ROLLBACK');
        return {
          type: 'https://api.service.com/errors/insufficient-stock',
          title: 'Insufficient Stock',
          status: 409,
          detail: `Недостаточно остатка для товара ${product.id}. Доступно: ${product.stock}, запрошено: ${item.quantity}.`,
          instance: `/orders/products/${product.id}`
        };
      }

      // Списание остатка
      await db.query(
        `UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2`,
        [item.quantity, product.id]
      );

      const itemTotal = product.price_cents * item.quantity;
      totalCents += itemTotal;
      orderItemsToInsert.push({ productId: product.id, quantity: item.quantity, priceCents: product.price_cents });
    }

    // Создание записи заказа
    const orderId = `ord_${crypto.randomUUID()}`;
    await db.query(
      `INSERT INTO orders (id, user_id, total_amount_cents, currency, status, created_at)
       VALUES ($1, $2, $3, 'RUB', 'pending_payment', NOW())`,
      [orderId, userId, totalCents]
    );

    // Добавление позиций заказа
    for (const oi of orderItemsToInsert) {
      await db.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)`,
        [orderId, oi.productId, oi.quantity, oi.priceCents]
      );
    }

    const result: OrderResult = {
      orderId,
      totalAmountCents: totalCents,
      currency: 'RUB',
      status: 'pending_payment'
    };

    // Сохранение ключа идемпотентности внутри той же транзакции
    await db.query(
      `INSERT INTO idempotency_keys (key, user_id, status_code, response_body, expires_at)
       VALUES ($1, $2, 201, $3, NOW() + INTERVAL '24 hours')`,
      [idempotencyKey, userId, JSON.stringify(result)]
    );

    // Фиксация транзакции
    await db.query('COMMIT');
    return result;

  } catch (err: any) {
    await db.query('ROLLBACK');
    return {
      type: 'https://api.service.com/errors/internal-error',
      title: 'Internal Server Error',
      status: 500,
      detail: err.message || 'Произошла непредвиденная ошибка при создании заказа.',
      instance: `/orders`
    };
  }
}

// ============================================================================
// 3. Безопасная проверка вебхука оплаты (Timing-safe HMAC)
// ============================================================================

export function verifyWebhookSignature(
  rawPayload: string | Buffer,
  signatureHeader: string,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;

  const parts = signatureHeader.split(',');
  const timestampPart = parts.find(p => p.startsWith('t='));
  const signaturePart = parts.find(p => p.startsWith('v1='));

  if (!timestampPart || !signaturePart) return false;

  const timestamp = timestampPart.split('=')[1];
  const expectedSignature = signaturePart.split('=')[1];

  // Защита от Replay-атак: проверка возраста сообщения (не старше 5 минут)
  const currentTimestamp = Math.floor(Date.now() / 1000);
  if (Math.abs(currentTimestamp - Number.parseInt(timestamp, 10)) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawPayload.toString()}`;
  const computedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload)
    .digest('hex');

  // КРИТИЧЕСКИ ВАЖНО: timingSafeEqual предотвращает атаки по времени (Timing Attacks)
  const computedBuffer = Buffer.from(computedSignature, 'utf-8');
  const expectedBuffer = Buffer.from(expectedSignature, 'utf-8');

  if (computedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(computedBuffer, expectedBuffer);
}

// ============================================================================
// 4. Интеграционный тест: подтверждение игнорирования подмены цен клиентом
// ============================================================================

export async function testClientPriceTamperingPrevention() {
  console.log('🧪 Тест защиты: серверный расчет цен и игнорирование подмены от клиента...');

  // Симуляция каталога БД
  const catalog = {
    'prod_premium': { price_cents: 99000, stock: 5 } // 990.00 RUB
  };

  // Клиент-злоумышленник пытается отправить цену 1 копейка
  const maliciousClientPayload = {
    idempotencyKey: 'idemp_test_123',
    userId: 'usr_attacker',
    items: [
      { productId: 'prod_premium', quantity: 1, clientAttemptedPrice: 1 } // Попытка подмены!
    ]
  };

  const mockDb: DatabaseClient = {
    async query(sql: string, params?: any[]) {
      if (sql.includes('SELECT id, price_cents, stock FROM products')) {
        const prod = catalog['prod_premium'];
        return { rows: [{ id: 'prod_premium', price_cents: prod.price_cents, stock: prod.stock }] };
      }
      return { rows: [] };
    }
  };

  const order = await createOrder(mockDb, maliciousClientPayload);

  if ('status' in order && order.status === 'pending_payment') {
    if (order.totalAmountCents === 99000) {
      console.log('  ✅ PASS: Сервер полностью проигнорировал цену клиента и взял 990.00 RUB из базы данных.');
      return true;
    }
    console.error(`  ❌ FAIL: Сервер принял некорректную цену: ${order.totalAmountCents}`);
    return false;
  }

  console.error('  ❌ FAIL: Заказ не был создан корректно.');
  return false;
}
