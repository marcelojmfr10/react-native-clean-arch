import { Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { Money } from '@/shared/domain/value-objects/money.value-object';

import {
  createCategory,
  createProduct,
  createStore,
  createWarranty,
  testId,
} from '../shared/infrastructure/sqlite/test-entities';

interface TestPurchaseData {
  // Distingue los ids del producto, la tienda y la garantía de cada compra.
  number: number;
  name?: string;
  storeName?: string;
  purchaseDate?: string;
  price?: Money;
}

// Compra con una garantía de 12 meses.
export function createTestPurchase({
  number,
  name = `Producto ${number}`,
  storeName = `Tienda ${number}`,
  purchaseDate = '2026-01-10',
  price,
}: TestPurchaseData): Purchase {
  const product = createProduct({
    id: testId(200 + number),
    name,
    storeId: testId(300 + number),
    purchaseDate,
    purchasePrice: price,
    createdAt: purchaseDate,
  });

  return Purchase.create({
    product,
    category: createCategory(),
    store: createStore({ id: testId(300 + number), name: storeName }),
    warranties: [
      createWarranty({
        id: testId(400 + number),
        productId: product.id,
        startDate: purchaseDate,
        createdAt: purchaseDate,
      }),
    ],
  });
}
