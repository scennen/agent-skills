/**
 * order-payment-flow.ts
 *
 * Reference template for transactional order creation and payment with race and price-tampering protection.
 *
 * Engineering laws enforced:
 * 1. Idempotency: atomic Idempotency-Key claim inside the database transaction.
 * 2. Server-side pricing: client sends ONLY product IDs and quantities; server loads prices from DB.
 * 3. Deadlock-free row locks: batch fetch with WHERE id = ANY($1) ORDER BY id FOR UPDATE.
 * 4. Provider webhooks: HMAC signature check via crypto.timingSafeEqual.
 * 5. Error contract: typed RFC 7807 errors without leaking internal stack traces.
 */

import crypto from 'node:crypto';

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

export interface DatabaseClient {
  query<T = any>(sql: string, params?: any[]): Promise<{ rows: T[]; rowCount?: number }>;
}

export async function createOrder(
  db: DatabaseClient,
  req: CreateOrderRequest
): Promise<OrderResult | ProblemDetails> {
  const { idempotencyKey, userId, items } = req;

  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    return {
      type: 'https://api.service.com/errors/invalid-request',
      title: 'Invalid Request',
      status: 400,
      detail: 'The Idempotency-Key header is required to create an order.',
      instance: '/orders'
    };
  }

  if (!items || !Array.isArray(items) || items.length === 0) {
    return {
      type: 'https://api.service.com/errors/validation-failed',
      title: 'Validation Failed',
      status: 422,
      detail: 'An order must contain at least one item.',
      instance: '/orders',
      invalid_params: [{ name: 'items', reason: 'Array must not be empty' }]
    };
  }

  // Merge duplicate productId entries and sort IDs deterministically to prevent deadlocks
  const mergedQuantities = new Map<string, number>();
  for (const item of items) {
    if (!item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0) {
      return {
        type: 'https://api.service.com/errors/validation-failed',
        title: 'Validation Failed',
        status: 422,
        detail: `Invalid quantity for product ${item.productId || 'unknown'}.`,
        instance: '/orders',
        invalid_params: [{ name: 'items', reason: 'quantity must be a positive integer' }]
      };
    }
    mergedQuantities.set(item.productId, (mergedQuantities.get(item.productId) ?? 0) + item.quantity);
  }

  const sortedProductIds = [...mergedQuantities.keys()].sort();

  await db.query('BEGIN');

  try {
    // 1. Atomically claim the idempotency key inside the transaction to stop concurrent duplicates
    const claimRes = await db.query<{ key: string }>(
      `INSERT INTO idempotency_keys (key, user_id, status_code, response_body, expires_at)
       VALUES ($1, $2, 0, '{}', NOW() + INTERVAL '24 hours')
       ON CONFLICT (key, user_id) DO NOTHING
       RETURNING key`,
      [idempotencyKey, userId]
    );

    if (claimRes.rows.length === 0) {
      const existingKey = await db.query<{ response_body: string; status_code: number }>(
        `SELECT response_body, status_code FROM idempotency_keys WHERE key = $1 AND user_id = $2`,
        [idempotencyKey, userId]
      );
      await db.query('ROLLBACK');

      const cached = existingKey.rows[0];
      if (!cached || cached.status_code === 0) {
        return {
          type: 'https://api.service.com/errors/idempotency-in-progress',
          title: 'Conflict',
          status: 409,
          detail: 'A request with this Idempotency-Key is still in progress.',
          instance: '/orders'
        };
      }
      return JSON.parse(cached.response_body) as OrderResult;
    }

    // 2. Batch-lock product rows in sorted ID order to avoid N+1 queries and deadlocks
    const productsRes = await db.query<{ id: string; price_cents: number; stock: number }>(
      `SELECT id, price_cents, stock
       FROM products
       WHERE id = ANY($1)
       ORDER BY id ASC
       FOR UPDATE`,
      [sortedProductIds]
    );

    const productMap = new Map(productsRes.rows.map(p => [p.id, p]));
    let totalCents = 0;
    const orderItemsToInsert: Array<{ productId: string; quantity: number; priceCents: number }> = [];

    for (const productId of sortedProductIds) {
      const quantity = mergedQuantities.get(productId)!;
      const product = productMap.get(productId);

      if (!product) {
        await db.query('ROLLBACK');
        return {
          type: 'https://api.service.com/errors/not-found',
          title: 'Product Not Found',
          status: 404,
          detail: `Product ${productId} was not found in the catalog.`,
          instance: `/orders/products/${productId}`
        };
      }

      if (product.stock < quantity) {
        await db.query('ROLLBACK');
        return {
          type: 'https://api.service.com/errors/insufficient-stock',
          title: 'Insufficient Stock',
          status: 409,
          detail: `Insufficient stock for product ${product.id}. Available: ${product.stock}, requested: ${quantity}.`,
          instance: `/orders/products/${product.id}`
        };
      }

      await db.query(
        `UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2`,
        [quantity, product.id]
      );

      totalCents += product.price_cents * quantity;
      orderItemsToInsert.push({ productId: product.id, quantity, priceCents: product.price_cents });
    }

    const orderId = `ord_${crypto.randomUUID()}`;
    await db.query(
      `INSERT INTO orders (id, user_id, total_amount_cents, currency, status, created_at)
       VALUES ($1, $2, $3, 'RUB', 'pending_payment', NOW())`,
      [orderId, userId, totalCents]
    );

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

    await db.query(
      `UPDATE idempotency_keys
       SET status_code = 201, response_body = $3
       WHERE key = $1 AND user_id = $2`,
      [idempotencyKey, userId, JSON.stringify(result)]
    );

    await db.query('COMMIT');
    return result;
  } catch (err) {
    await db.query('ROLLBACK');
    console.error('[createOrder] Internal failure:', err);
    return {
      type: 'https://api.service.com/errors/internal-error',
      title: 'Internal Server Error',
      status: 500,
      detail: 'An internal error occurred while creating the order.',
      instance: '/orders'
    };
  }
}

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

  const timestamp = Number.parseInt(timestampPart.slice(2), 10);
  const expectedSignature = signaturePart.slice(3).trim();

  if (!Number.isFinite(timestamp) || !/^[0-9a-f]{64}$/i.test(expectedSignature)) {
    return false;
  }

  const currentTimestamp = Math.floor(Date.now() / 1000);
  if (Math.abs(currentTimestamp - timestamp) > 300) {
    return false;
  }

  const signedPayload = `${timestamp}.${rawPayload.toString()}`;
  const computedBuffer = crypto
    .createHmac('sha256', webhookSecret)
    .update(signedPayload)
    .digest();

  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  if (computedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(computedBuffer, expectedBuffer);
}

export async function testClientPriceTamperingPrevention() {
  console.log('🧪 Security check: server-side pricing ignores client-tampered prices...');

  const catalog: Record<string, { price_cents: number; stock: number }> = {
    prod_premium: { price_cents: 99000, stock: 5 }
  };

  const maliciousClientPayload = {
    idempotencyKey: 'idemp_test_123',
    userId: 'usr_attacker',
    items: [
      { productId: 'prod_premium', quantity: 1, clientAttemptedPrice: 1 }
    ]
  };

  const mockDb: DatabaseClient = {
    async query(sql: string, params?: any[]) {
      const normSql = sql.replace(/\s+/g, ' ');
      if (normSql.includes('INSERT INTO idempotency_keys')) {
        return { rows: [{ key: params?.[0] }] };
      }
      if (normSql.includes('SELECT id, price_cents, stock FROM products')) {
        const prod = catalog.prod_premium;
        return { rows: [{ id: 'prod_premium', price_cents: prod.price_cents, stock: prod.stock }] };
      }
      return { rows: [] };
    }
  };

  const order = await createOrder(mockDb, maliciousClientPayload);

  if ('status' in order && order.status === 'pending_payment') {
    if (order.totalAmountCents === 99000) {
      console.log('  ✅ PASS: Server ignored client price and billed 990.00 RUB from database.');
      return true;
    }
    console.error(`  ❌ FAIL: Server accepted unexpected price total: ${order.totalAmountCents}`);
    return false;
  }

  console.error('  ❌ FAIL: Order creation did not succeed as expected.');
  return false;
}
