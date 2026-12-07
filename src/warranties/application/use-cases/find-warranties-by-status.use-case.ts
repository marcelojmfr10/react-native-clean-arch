import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import {
  getWarrantyStatus,
  type Warranty,
  type WarrantyStatus,
} from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface FindWarrantiesByStatusUseCaseDependencies {
  repository: WarrantyRepository;
  settingsRepository: SettingsRepository;
  dateProvider: DateProvider;
}

export class FindWarrantiesByStatusUseCase {
  private readonly repository: WarrantyRepository;
  private readonly settingsRepository: SettingsRepository;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    settingsRepository,
    dateProvider,
  }: FindWarrantiesByStatusUseCaseDependencies) {
    this.repository = repository;
    this.settingsRepository = settingsRepository;
    this.dateProvider = dateProvider;
  }

  // No incluye las archivadas.
  async execute(status: WarrantyStatus): Promise<Warranty[]> {
    const settings = (await this.settingsRepository.find()) ?? Settings.createDefault();
    const today = this.dateProvider.today();
    const warranties = await this.repository.findAll();

    return warranties.filter(
      (warranty) =>
        !warranty.isArchived &&
        getWarrantyStatus(warranty, today, settings.expiringThresholdDays) === status,
    );
  }
}
