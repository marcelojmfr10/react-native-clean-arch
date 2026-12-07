import { beforeEach, describe, expect, test } from 'vitest';

import { Settings } from '@/settings/domain/entities/settings.entity';
import { FindWarrantiesByStatusUseCase } from '@/warranties/application/use-cases/find-warranties-by-status.use-case';

import { createDateProviderStub } from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createCategory,
  createProduct,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

// Hoy es 2026-06-15. Vencen el 2026-06-10, el 2026-07-10 y el 2027-01-10.
const expired = createWarranty({ id: testId(1), durationMonths: 5 });
const expiring = createWarranty({ id: testId(2), durationMonths: 6 });
const active = createWarranty({ id: testId(3), durationMonths: 12 });

describe('FindWarrantiesByStatusUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindWarrantiesByStatusUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindWarrantiesByStatusUseCase({
      repository: repositories.warranties,
      settingsRepository: repositories.settings,
      dateProvider: createDateProviderStub('2026-06-15'),
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(expired);
    await repositories.warranties.save(expiring);
    await repositories.warranties.save(active);
    await repositories.warranties.save(
      createWarranty({ id: testId(4), durationMonths: 12, isArchived: true }),
    );
  });

  test.each([
    ['expired', expired],
    ['expiring', expiring],
    ['active', active],
  ] as const)('devuelve las garantías %s sin las archivadas', async (status, expected) => {
    await expect(useCase.execute(status)).resolves.toEqual([expected]);
  });

  test('usa el umbral de la configuración guardada', async () => {
    await repositories.settings.save(
      Settings.create({ ...Settings.createDefault(), expiringThresholdDays: 10 }),
    );

    await expect(useCase.execute('expiring')).resolves.toEqual([]);
    await expect(useCase.execute('active')).resolves.toHaveLength(2);
  });
});
