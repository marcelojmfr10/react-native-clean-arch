import { beforeEach, describe, expect, test } from 'vitest';

import type { SqliteCategoryRepository } from '@/categories/infrastructure/repositories/sqlite.category-repository';
import { ConflictError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  CATEGORY_ID,
  MISSING_ID,
  createCategory,
  createProduct,
  createRepositories,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SqliteCategoryRepository', () => {
  let repositories: TestRepositories;
  let repository: SqliteCategoryRepository;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    repository = repositories.categories;
  });

  test('devuelve undefined cuando el id no está registrado', async () => {
    await expect(repository.findById(CATEGORY_ID)).resolves.toBeUndefined();
  });

  test('guarda y recupera todos los datos', async () => {
    const category = createCategory({ isSystem: true });

    await repository.save(category);

    await expect(repository.findById(CATEGORY_ID)).resolves.toEqual(category);
  });

  test('busca con el id normalizado', async () => {
    await repository.save(createCategory());

    await expect(repository.findById(` ${CATEGORY_ID.toUpperCase()} `)).resolves.toBeDefined();
  });

  test('reemplaza los datos cuando el id ya existe', async () => {
    const updated = createCategory({ name: 'Cómputo' });
    await repository.save(createCategory({ isSystem: true }));

    await repository.save(updated);

    await expect(repository.findById(CATEGORY_ID)).resolves.toEqual(updated);
  });

  test('elimina por id e ignora un id que no existe', async () => {
    await repository.save(createCategory());

    await repository.delete(MISSING_ID);
    await expect(repository.findById(CATEGORY_ID)).resolves.toBeDefined();

    await repository.delete(CATEGORY_ID);
    await expect(repository.findById(CATEGORY_ID)).resolves.toBeUndefined();
  });

  test('lista todas por nombre sin distinguir mayúsculas', async () => {
    const second = createCategory({ id: testId(1), name: 'Hogar' });
    const first = createCategory({ id: testId(2), name: 'deportes' });
    await repository.save(second);
    await repository.save(first);

    await expect(repository.findAll()).resolves.toEqual([first, second]);
  });

  test('rechaza eliminar una categoría con productos y la conserva', async () => {
    await repository.save(createCategory());
    await repositories.products.save(createProduct());

    await expect(repository.delete(CATEGORY_ID)).rejects.toThrow(
      new ConflictError('No se puede eliminar una categoría que tiene productos'),
    );
    await expect(repository.findById(CATEGORY_ID)).resolves.toEqual(createCategory());
  });

  test('permite actualizar una categoría con productos', async () => {
    await repository.save(createCategory());
    await repositories.products.save(createProduct());

    await repository.save(createCategory({ name: 'Cómputo' }));

    await expect(repositories.products.findByCategoryId(CATEGORY_ID)).resolves.toHaveLength(1);
  });
});
