import { Settings, type CreateSettingsData } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';

export class UpdateSettingsUseCase {
  private readonly repository: SettingsRepository;

  constructor(repository: SettingsRepository) {
    this.repository = repository;
  }

  async execute(input: CreateSettingsData): Promise<Settings> {
    const settings = Settings.create(input);

    await this.repository.save(settings);

    return settings;
  }
}
