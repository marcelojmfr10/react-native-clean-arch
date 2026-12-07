import { describe, expect, test } from 'vitest';

import {
  filterPurchases,
  sortByDueDate,
} from '@/purchases/domain/value-objects/purchase-filters.value-object';

import { CATEGORY_ID, MISSING_ID } from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';

const today = '2026-06-01';
const expired = createTestPurchase({ number: 1, name: 'Radio', purchaseDate: '2025-01-01' });
const expiring = createTestPurchase({ number: 2, name: 'Televisor', purchaseDate: '2025-06-10' });
const active = createTestPurchase({ number: 3, storeName: 'Radiolandia' });
const purchases = [expired, active, expiring];

describe('filterPurchases', () => {
  test.each([
    ['sin filtros deja todas', { text: ' ' }, purchases],
    ['busca en el producto y en la tienda', { text: 'RADIO' }, [expired, active]],
    ['filtra por estado', { text: '', status: 'expiring' as const }, [expiring]],
    ['filtra por tienda', { text: '', storeId: active.store?.id }, [active]],
    ['filtra por categoría', { text: '', categoryId: CATEGORY_ID }, purchases],
    ['descarta otras categorías', { text: '', categoryId: MISSING_ID }, []],
  ])('%s', (_name, filters, expected) => {
    expect(filterPurchases(purchases, filters, today, 30)).toEqual(expected);
  });
});

test('sortByDueDate deja las vencidas al final', () => {
  expect(sortByDueDate(purchases, today)).toEqual([expiring, active, expired]);
});
