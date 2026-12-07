import { describe, expect, test } from 'vitest';

import { Category } from '@/categories/domain/entities/category.entity';
import {
  toCategory,
  toCategoryRow,
  type CategoryRow,
} from '@/categories/infrastructure/mappers/category.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import { CATEGORY_ID, createCategory } from '../../../shared/infrastructure/sqlite/test-entities';

const row: CategoryRow = {
  id: CATEGORY_ID,
  name: 'Electrónica',
  icon: 'laptopcomputer',
  color: '#1A2B3C',
  default_warranty_months: 12,
  is_system: 1,
  created_at: '2026-01-01',
};

describe('Category Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const category = toCategory(row);

    expect(category).toBeInstanceOf(Category);
    expect(category).toEqual(createCategory({ isSystem: true }));
  });

  test('convierte la entidad en la fila', () => {
    expect(toCategoryRow(createCategory({ isSystem: true }))).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: CategoryRow = { ...row, is_system: 0 };

    expect(toCategory(minimalRow)).toEqual(createCategory());
    expect(toCategoryRow(createCategory())).toEqual(minimalRow);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toCategory({ ...row, default_warranty_months: 0 })).toThrow(
      new ValidationError('El defaultWarrantyMonths debe ser un número entero entre 1 y 240'),
    );
  });
});
