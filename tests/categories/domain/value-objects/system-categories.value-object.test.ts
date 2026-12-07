import { expect, test } from 'vitest';

import { Category } from '@/categories/domain/entities/category.entity';
import {
  sortCategories,
  systemCategories,
} from '@/categories/domain/value-objects/system-categories.value-object';

import { createCategory } from '../../../shared/infrastructure/sqlite/test-entities';

test('las categorías del sistema van primero y en su orden', () => {
  const system = systemCategories.map((data) =>
    Category.create({ ...data, isSystem: true, createdAt: '2026-01-01' }),
  );
  const custom = createCategory();

  expect(sortCategories([custom, ...system.toReversed()])).toEqual([...system, custom]);
});
