import { expect, test } from 'vitest';

import { CreateSystemCategoriesUseCase } from '@/categories/application/use-cases/create-system-categories.use-case';
import { Category } from '@/categories/domain/entities/category.entity';
import { systemCategories } from '@/categories/domain/value-objects/system-categories.value-object';

import { createDateProviderStub } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import { createRepositories } from '../../../shared/infrastructure/sqlite/test-entities';

test('crea las que faltan y conserva las que ya existen', async () => {
  const { categories } = createRepositories(await createTestDatabase());
  const existing = Category.create({
    ...systemCategories[0],
    color: '#000000',
    isSystem: true,
    createdAt: '2025-01-01',
  });
  const useCase = new CreateSystemCategoriesUseCase({
    repository: categories,
    dateProvider: createDateProviderStub('2026-02-01'),
  });

  await categories.save(existing);
  await useCase.execute();
  await useCase.execute();

  expect(await categories.findAll()).toHaveLength(systemCategories.length);
  expect(await categories.findById(existing.id)).toEqual(existing);
});
