import { describe, expect, test } from 'vitest';

import { Store } from '@/stores/domain/entities/store.entity';
import { toStore, toStoreRow, type StoreRow } from '@/stores/infrastructure/mappers/store.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import { STORE_ID, createStore } from '../../../shared/infrastructure/sqlite/test-entities';

const row: StoreRow = {
  id: STORE_ID,
  name: 'Tienda Centro',
  website: 'https://tienda.mx',
  phone: '555',
  email: 'a@tienda.mx',
  address: 'Calle 1',
  created_at: '2026-01-01',
};

describe('Store Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const store = toStore(row);

    expect(store).toBeInstanceOf(Store);
    expect(store).toEqual(
      createStore({
        website: 'https://tienda.mx',
        phone: '555',
        email: 'a@tienda.mx',
        address: 'Calle 1',
      }),
    );
  });

  test('convierte la entidad en la fila', () => {
    expect(
      toStoreRow(
        createStore({
          website: 'https://tienda.mx',
          phone: '555',
          email: 'a@tienda.mx',
          address: 'Calle 1',
        }),
      ),
    ).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: StoreRow = { ...row, website: null, phone: null, email: null, address: null };

    expect(toStore(minimalRow)).toEqual(createStore());
    expect(toStoreRow(createStore())).toEqual(minimalRow);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toStore({ ...row, name: '' })).toThrow(
      new ValidationError('El nombre de la tienda es obligatorio'),
    );
  });
});
