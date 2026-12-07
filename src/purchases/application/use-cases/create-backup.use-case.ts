import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';
import {
  serializeBackup,
  toPurchaseRecord,
} from '@/purchases/domain/value-objects/purchase-backup.value-object';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { FileSharer } from '@/shared/domain/services/file.sharer';

export interface CreateBackupUseCaseDependencies {
  repository: PurchaseRepository;
  reminderRepository: ReminderRepository;
  fileSharer: FileSharer;
  dateProvider: DateProvider;
}

export class CreateBackupUseCase {
  private readonly repository: PurchaseRepository;
  private readonly reminderRepository: ReminderRepository;
  private readonly fileSharer: FileSharer;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    reminderRepository,
    fileSharer,
    dateProvider,
  }: CreateBackupUseCaseDependencies) {
    this.repository = repository;
    this.reminderRepository = reminderRepository;
    this.fileSharer = fileSharer;
    this.dateProvider = dateProvider;
  }

  // Devuelve cuántas compras incluye el respaldo.
  async execute(): Promise<number> {
    const today = this.dateProvider.today();
    const purchases = await this.repository.findAll();
    const reminders = await this.reminderRepository.findByStatus('scheduled');
    const records = purchases.map((purchase) =>
      toPurchaseRecord(
        purchase,
        reminders
          .filter(({ warrantyId }) => warrantyId === purchase.currentWarranty.id)
          .map(({ offsetDays }) => offsetDays),
      ),
    );

    await this.fileSharer.shareJson(
      `garantias-respaldo-${today}.json`,
      serializeBackup(records, today),
    );

    return records.length;
  }
}
