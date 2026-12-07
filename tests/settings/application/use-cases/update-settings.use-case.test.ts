import { beforeEach, describe, expect, test, vi } from 'vitest';

import { UpdateSettingsUseCase } from '@/settings/application/use-cases/update-settings.use-case';
import { Settings } from '@/settings/domain/entities/settings.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  createRepositories,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

const input = { ...Settings.createDefault(), theme: 'dark', reminderOffsetsDays: [15] } as const;

describe('UpdateSettingsUseCase', () => {
  let repositories: TestRepositories;
  let useCase: UpdateSettingsUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    useCase = new UpdateSettingsUseCase({ repository: repositories.settings });
  });

  test('guarda la configuración que devuelve', async () => {
    const settings = await useCase.execute(input);

    expect(settings).toEqual(Settings.create(input));
    await expect(repositories.settings.find()).resolves.toEqual(settings);
  });

  test('reemplaza la configuración anterior', async () => {
    await useCase.execute(input);
    await useCase.execute({ ...input, theme: 'light' });

    await expect(repositories.settings.find()).resolves.toMatchObject({ theme: 'light' });
  });

  test('no guarda datos inválidos', async () => {
    const save = vi.spyOn(repositories.settings, 'save');

    await expect(useCase.execute({ ...input, locale: ' ' })).rejects.toThrow(
      new ValidationError('El locale es obligatorio'),
    );
    expect(save).not.toHaveBeenCalled();
  });
});
