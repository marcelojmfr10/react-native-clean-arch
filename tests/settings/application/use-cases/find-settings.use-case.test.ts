import { beforeEach, describe, expect, test } from 'vitest';

import { FindSettingsUseCase } from '@/settings/application/use-cases/find-settings.use-case';
import { Settings } from '@/settings/domain/entities/settings.entity';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('FindSettingsUseCase', () => {
  let repositories: TestRepositories;
  let useCase: FindSettingsUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new FindSettingsUseCase({ repository: repositories.settings });
  });

  test('devuelve la configuración por defecto cuando no hay ninguna guardada', async () => {
    await expect(useCase.execute()).resolves.toEqual(Settings.createDefault());
  });

  test('devuelve la configuración guardada', async () => {
    const settings = Settings.create({ ...Settings.createDefault(), theme: 'dark' });
    await repositories.settings.save(settings);

    await expect(useCase.execute()).resolves.toEqual(settings);
  });
});
