import { describe, expect, test } from 'vitest';

import { Product } from '@/products/domain/entities/product.entity';
import {
  toProduct,
  toProductRow,
  type ProductRow,
} from '@/products/infrastructure/mappers/product.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  CATEGORY_ID,
  PRODUCT_ID,
  STORE_ID,
  createProduct,
} from '../../../shared/infrastructure/sqlite/test-entities';

const row: ProductRow = {
  id: PRODUCT_ID,
  name: 'Laptop',
  brand: 'Acme',
  model: 'X1',
  serial_number: 'SN-001',
  category_id: CATEGORY_ID,
  store_id: STORE_ID,
  purchase_date: '2026-01-10',
  purchase_price_cents: 1_999_900,
  purchase_price_currency: 'MXN',
  image_uri: 'file:///laptop.jpg',
  notes: 'En oferta',
  created_at: '2026-01-15',
  updated_at: '2026-01-20',
};

describe('Product Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const product = toProduct(row);

    expect(product).toBeInstanceOf(Product);
    expect(product).toEqual(
      createProduct({
        brand: 'Acme',
        model: 'X1',
        serialNumber: 'SN-001',
        storeId: STORE_ID,
        purchasePrice: { amountCents: 1_999_900, currency: 'MXN' },
        imageUri: 'file:///laptop.jpg',
        notes: 'En oferta',
        updatedAt: '2026-01-20',
      }),
    );
  });

  test('convierte la entidad en la fila', () => {
    expect(
      toProductRow(
        createProduct({
          brand: 'Acme',
          model: 'X1',
          serialNumber: 'SN-001',
          storeId: STORE_ID,
          purchasePrice: { amountCents: 1_999_900, currency: 'MXN' },
          imageUri: 'file:///laptop.jpg',
          notes: 'En oferta',
          updatedAt: '2026-01-20',
        }),
      ),
    ).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: ProductRow = {
      ...row,
      brand: null,
      model: null,
      serial_number: null,
      store_id: null,
      purchase_price_cents: null,
      purchase_price_currency: null,
      image_uri: null,
      notes: null,
      updated_at: '2026-01-15',
    };

    expect(toProduct(minimalRow)).toEqual(createProduct());
    expect(toProductRow(createProduct())).toEqual(minimalRow);
  });

  test('conserva un precio de 0', () => {
    const purchasePrice = { amountCents: 0, currency: 'MXN' } as const;

    expect(toProduct(toProductRow(createProduct({ purchasePrice }))).purchasePrice).toEqual(
      purchasePrice,
    );
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toProduct({ ...row, purchase_price_cents: -1 })).toThrow(
      new ValidationError('El precio de compra no puede ser negativo'),
    );
  });
});
