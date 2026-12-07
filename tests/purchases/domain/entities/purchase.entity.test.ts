import { describe, expect, test } from 'vitest';

import {
  Purchase,
  getCoverageProgress,
  getDaysLeft,
  getPurchaseStatus,
} from '@/purchases/domain/entities/purchase.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  MISSING_ID,
  STORE_ID,
  createCategory,
  createProduct,
  createStore,
  createWarranty,
  testId,
} from '../../../shared/infrastructure/sqlite/test-entities';

const createPurchase = (warranties = [createWarranty()]) =>
  Purchase.create({
    product: createProduct({ storeId: STORE_ID }),
    category: createCategory(),
    store: createStore(),
    warranties,
  });

const extension = { id: testId(1), durationMonths: 6, createdAt: '2026-02-01' };

describe('Purchase', () => {
  test('ordena las garantías y usa la última en vencer como actual', () => {
    const first = createWarranty();
    const second = createWarranty({ id: testId(1), startDate: '2027-01-10' });
    const purchase = createPurchase([second, first]);

    expect(purchase.warranties).toEqual([first, second]);
    expect(purchase.currentWarranty).toEqual(second);
  });

  test('rechaza una compra sin garantías', () => {
    expect(() => createPurchase([])).toThrow(
      new ValidationError('La compra debe tener una garantía'),
    );
  });

  test('rechaza una garantía de otro producto', () => {
    expect(() => createPurchase([createWarranty({ productId: MISSING_ID })])).toThrow(
      new ValidationError('Todas las garantías deben ser del producto comprado'),
    );
  });

  test('rechaza una tienda que no es la del producto', () => {
    expect(() =>
      Purchase.create({
        product: createProduct(),
        category: createCategory(),
        store: createStore(),
        warranties: [createWarranty()],
      }),
    ).toThrow(
      new ValidationError('La categoría y la tienda deben ser las del producto comprado'),
    );
  });

  test('los meses extra empiezan donde termina la garantía actual', () => {
    const original = createPurchase();
    const extended = original.extend({ ...extension, type: 'store' });

    expect(extended.currentWarranty).toMatchObject({
      type: 'store',
      provider: 'Tienda Centro',
      startDate: '2027-01-10',
      endDate: '2027-07-10',
    });
    expect(original.warranties).toHaveLength(1);
  });

  test('solo admite una segunda póliza', () => {
    const policy = { ...extension, type: 'extended', provider: 'Seguros' } as const;
    const extended = createPurchase().extend(policy);

    expect(extended.currentWarranty.provider).toBe('Seguros');
    expect(() => extended.extend({ ...policy, id: testId(2) })).toThrow(
      new ValidationError('Solo se permite una segunda póliza por compra'),
    );
  });

  test('la segunda póliza necesita la aseguradora', () => {
    expect(() => createPurchase().extend({ ...extension, type: 'extended', provider: ' ' })).toThrow(
      new ValidationError('Indica la aseguradora o tienda'),
    );
  });

  test.each([0, 61, 1.5])('rechaza una extensión de %s meses', (durationMonths) => {
    expect(() => createPurchase().extend({ ...extension, type: 'store', durationMonths })).toThrow(
      new ValidationError('La extensión debe ser de 1 a 60 meses'),
    );
  });

  test.each([
    ['2026-12-10', 31, 'active'],
    ['2026-12-11', 30, 'expiring'],
    ['2027-01-10', 0, 'expiring'],
    ['2027-01-11', -1, 'expired'],
  ])('el %s quedan %i días y su estado es %s', (today, daysLeft, status) => {
    expect(getDaysLeft(createPurchase(), today)).toBe(daysLeft);
    expect(getPurchaseStatus(createPurchase(), today, 30)).toBe(status);
  });

  test('la parte transcurrida de la cobertura va de 0 a 1', () => {
    expect(getCoverageProgress(createPurchase(), '2025-01-01')).toBe(0);
    expect(getCoverageProgress(createPurchase(), '2026-07-11')).toBeCloseTo(0.5, 1);
    expect(getCoverageProgress(createPurchase(), '2028-01-01')).toBe(1);
  });
});
