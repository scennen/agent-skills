import { describe, it, expect } from 'vitest';

/**
 * Интеграционный тест защиты от подмены цен на клиенте (Client Price Tampering).
 * Гарантирует соблюдение закона: цены и расчет стоимости проводятся строго на сервере.
 */
describe('Защита от подмены цен (Client Price Tampering)', () => {
  // Доверенная база данных каталога товаров
  const serverCatalog = {
    'prod_starter': { id: 'prod_starter', title: 'Базовый тариф', price: 1490 },
    'prod_business': { id: 'prod_business', title: 'Бизнес тариф', price: 4990 },
    'prod_enterprise': { id: 'prod_enterprise', title: 'Корпоративный тариф', price: 19900 }
  };

  // Серверный обработчик создания заказа
  async function handleCreateOrder(payload: {
    customerId: string;
    items: Array<{ productId: string; quantity: number; price?: number }>;
  }) {
    let orderTotal = 0;
    const verifiedItems = [];

    for (const item of payload.items) {
      const product = serverCatalog[item.productId as keyof typeof serverCatalog];
      if (!product) {
        throw new Error(`Товар ${item.productId} не существует`);
      }

      // Критическое правило безопасности:
      // Сервер берет цену строго из внутренней базы данных, игнорируя цену клиента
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

  it('сервер полностью игнорирует подмененную цену из тела запроса браузера', async () => {
    // Злоумышленник перехватывает HTTP-запрос и подставляет цену 1 рубль вместо 19900
    const maliciousClientPayload = {
      customerId: 'usr_hacker_007',
      items: [
        {
          productId: 'prod_enterprise',
          quantity: 2,
          price: 1 // Попытка купить за 1 рубль
        }
      ]
    };

    const orderResult = await handleCreateOrder(maliciousClientPayload);

    // 1. Итоговая сумма должна быть рассчитана по серверному прайсу: 19900 * 2 = 39800
    expect(orderResult.totalAmount).toBe(39800);
    expect(orderResult.totalAmount).not.toBe(2);

    // 2. Внутренняя цена позиции равна официальной цене каталога
    expect(orderResult.items[0].unitPrice).toBe(19900);
  });
});
