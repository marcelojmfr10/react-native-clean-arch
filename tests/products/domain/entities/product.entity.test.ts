import { describe, expect, test } from 'vitest';

import { Product, type CreateProductData } from '@/products/domain/entities/product.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import type { CurrencyCode } from '@/shared/domain/value-objects/money.value-object';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const CATEGORY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const STORE_ID = '7c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f';

const validData: CreateProductData = {
  id: ID,
  name: 'Laptop',
  categoryId: CATEGORY_ID,
  purchaseDate: '2026-01-10',
  createdAt: '2026-01-15',
};

const optionalTextFields = ['brand', 'model', 'serialNumber', 'imageUri', 'notes'] as const;

describe('Product Entity', () => {
  test('crea un producto con todos los datos recibidos', () => {
    const data: CreateProductData = {
      ...validData,
      brand: 'Acme',
      model: 'X1',
      serialNumber: 'SN-001',
      storeId: STORE_ID,
      purchasePrice: { amountCents: 1_999_900, currency: 'MXN' },
      imageUri: 'file:///images/laptop.jpg',
      notes: 'Comprada en oferta',
      updatedAt: '2026-01-20',
    };

    const product = Product.create(data);

    expect(product).toBeInstanceOf(Product);
    expect({ ...product }).toEqual(data);
  });

  test('crea un producto solo con los datos obligatorios', () => {
    expect({ ...Product.create(validData) }).toEqual({ ...validData, updatedAt: '2026-01-15' });
  });

  test('normaliza los ids y el nombre', () => {
    const product = Product.create({
      ...validData,
      id: ` ${ID.toUpperCase()} `,
      name: '  Laptop  ',
      categoryId: ` ${CATEGORY_ID.toUpperCase()} `,
      storeId: ` ${STORE_ID.toUpperCase()} `,
    });

    expect(product.id).toBe(ID);
    expect(product.name).toBe('Laptop');
    expect(product.categoryId).toBe(CATEGORY_ID);
    expect(product.storeId).toBe(STORE_ID);
  });

  test.each(optionalTextFields)('quita los espacios sobrantes de %s', (field) => {
    expect(Product.create({ ...validData, [field]: '  valor  ' })[field]).toBe('valor');
  });

  test.each([...optionalTextFields, 'storeId'] as const)(
    'deja %s sin valor cuando llega vacío',
    (field) => {
      expect(Product.create({ ...validData, [field]: '   ' })[field]).toBeUndefined();
    },
  );

  test.each(['', '   '])('rechaza el nombre vacío %j', (name) => {
    expect(() => Product.create({ ...validData, name })).toThrow(
      new ValidationError('El nombre del producto es obligatorio'),
    );
  });

  test('acepta un precio de compra de 0', () => {
    const purchasePrice = { amountCents: 0, currency: 'MXN' } as const;

    expect(Product.create({ ...validData, purchasePrice }).purchasePrice).toEqual(purchasePrice);
  });

  test('rechaza un precio de compra negativo', () => {
    expect(() =>
      Product.create({ ...validData, purchasePrice: { amountCents: -1, currency: 'MXN' } }),
    ).toThrow(new ValidationError('El precio de compra no puede ser negativo'));
  });

  test('rechaza un precio de compra con fracciones de centavo', () => {
    expect(() =>
      Product.create({ ...validData, purchasePrice: { amountCents: 10.5, currency: 'MXN' } }),
    ).toThrow(new ValidationError('El monto debe ser un número entero de centavos'));
  });

  test('rechaza un precio de compra en una moneda desconocida', () => {
    expect(() =>
      Product.create({
        ...validData,
        purchasePrice: { amountCents: 100, currency: 'XXX' as CurrencyCode },
      }),
    ).toThrow(new ValidationError('La moneda XXX no es válida'));
  });

  test.each(['id', 'categoryId', 'storeId'] as const)('rechaza un %s que no es UUID', (field) => {
    expect(() => Product.create({ ...validData, [field]: 'abc' })).toThrow(
      new ValidationError(`El ${field} debe ser un UUID válido`),
    );
  });

  test.each(['purchaseDate', 'createdAt', 'updatedAt'] as const)(
    'rechaza una fecha inválida en %s',
    (field) => {
      expect(() => Product.create({ ...validData, [field]: '2026-02-30' })).toThrow(
        new ValidationError(`El campo ${field} debe ser una fecha válida con formato YYYY-MM-DD`),
      );
    },
  );

  test('impide modificar sus datos en ejecución', () => {
    const product = Product.create(validData);

    expect(Reflect.set(product, 'name', 'Tablet')).toBe(false);
    expect(product.name).toBe('Laptop');
  });

  test('no cambia su precio cuando se modifica el objeto recibido', () => {
    const purchasePrice = { amountCents: 100, currency: 'MXN' as CurrencyCode };
    const product = Product.create({ ...validData, purchasePrice });

    purchasePrice.amountCents = 999;

    expect(product.purchasePrice).toEqual({ amountCents: 100, currency: 'MXN' });
  });
});
