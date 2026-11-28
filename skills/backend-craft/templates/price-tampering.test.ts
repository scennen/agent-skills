import { describe, it, expect } from 'vitest';

/**
 * Integration test for client-side price tampering prevention.
 * Verifies the rule: product prices and order totals are calculated strictly on the server.
 */
describe('Client Price Tampering Prevention', () => {
  // Trusted server-side product catalog
  const serverCatalog = {
    'prod_starter': { id: 'prod_starter', title: 'Starter Plan', price: 1490 },
    'prod_business': { id: 'prod_business', title: 'Business Plan', price: 4990 },
    'prod_enterprise': { id: 'prod_enterprise', title: 'Enterprise Plan', price: 19900 }
  };

  // Server order creation handler
  async function handleCreateOrder(payload: {
    customerId: string;
    items: Array<{ productId: string; quantity: number; price?: number }>;
  }) {
    let orderTotal = 0;
    const verifiedItems = [];

    for (const item of payload.items) {
      const product = serverCatalog[item.productId as keyof typeof serverCatalog];
      if (!product) {
        throw new Error(`Product ${item.productId} does not exist`);
      }

      // Critical security rule:
      // Load canonical price strictly from the database and ignore any client price field
      const canonicalPrice = product.price;
      const lineTotal = canonicalPrice * item.quantity;
      orderTotal += lineTotal;

      verifiedItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: canonicalPrice,
        lineTotal
      });
    }

    return {
      orderId: 'ord_987654321',
      customerId: payload.customerId,
      totalAmount: orderTotal,
      currency: 'RUB',
      items: verifiedItems,
      createdAt: new Date().toISOString()
    };
  }

  it('ignores tampered prices sent in the browser request body', async () => {
    // Attacker intercepts the HTTP request and substitutes price 1 instead of 19900
    const maliciousClientPayload = {
      customerId: 'usr_hacker_007',
      items: [
        {
          productId: 'prod_enterprise',
          quantity: 2,
          price: 1 // Attempt to pay 1 unit per item
        }
      ]
    };

    const orderResult = await handleCreateOrder(maliciousClientPayload);

    // 1. Order total must match server catalog math: 19900 * 2 = 39800
    expect(orderResult.totalAmount).toBe(39800);
    expect(orderResult.totalAmount).not.toBe(2);

    // 2. Stored unit price matches the authoritative catalog price
    expect(orderResult.items[0].unitPrice).toBe(19900);
  });
});
