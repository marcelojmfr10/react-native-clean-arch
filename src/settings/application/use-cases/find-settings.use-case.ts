import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';

export class FindSettingsUseCase {
  private readonly repository: SettingsRepository;

  constructor(repository: SettingsRepository) {
    this.repository = repository;
  }

  async execute(): Promise<Settings> {
    return (await this.repository.find()) ?? Settings.createDefault();
  }
}
