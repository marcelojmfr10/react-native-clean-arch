import { expect, test } from 'vitest';

import {
  getDraftErrors,
  usePurchaseDraft,
} from '@/purchases/presentation/state/purchase-draft.state';

import { CATEGORY_ID } from '../../../shared/infrastructure/sqlite/test-entities';

const today = '2026-02-01';

test('una compra nueva no conserva los datos de la anterior', () => {
  const { start, update } = usePurchaseDraft.getState();
  const initial = { purchaseDate: today, warrantyMonths: 12 };

  start({ ...initial, photoUri: 'file:///recibo.jpg' });
  update({ productName: 'TV' });
  start(initial);

  expect(usePurchaseDraft.getState().draft).toEqual({
    ...initial,
    productName: '',
    storeName: '',
    price: '',
  });
});

test('señala todos los campos por corregir', () => {
  const draft = { productName: ' ', storeName: '', price: '', purchaseDate: '', warrantyMonths: 12 };

  expect(getDraftErrors(draft, today, 'CLP')).toEqual({
    productName: 'Escribe el nombre del producto',
    storeName: 'Indica la tienda',
    purchaseDate: 'Fecha inválida',
    price: 'El precio debe ser mayor a 0',
    categoryId: 'Elige una categoría',
  });
});

test('acepta una compra completa y rechaza una fecha futura', () => {
  const draft = {
    productName: 'TV',
    storeName: 'Paris',
    price: '1.000',
    purchaseDate: today,
    warrantyMonths: 12,
    categoryId: CATEGORY_ID,
  };

  expect(getDraftErrors(draft, today, 'CLP')).toEqual({});
  expect(getDraftErrors({ ...draft, purchaseDate: '2026-02-02' }, today, 'CLP')).toEqual({
    purchaseDate: 'La fecha no puede ser futura',
  });
});
