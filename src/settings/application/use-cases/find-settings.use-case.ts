import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';

export interface FindSettingsUseCaseDependencies {
  repository: SettingsRepository;
}

export class FindSettingsUseCase {
  private readonly repository: SettingsRepository;

  constructor({ repository }: FindSettingsUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(): Promise<Settings> {
    return (await this.repository.find()) ?? Settings.createDefault();
  }
}
