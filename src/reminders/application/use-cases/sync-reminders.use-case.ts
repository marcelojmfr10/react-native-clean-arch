import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import {
  Reminder,
  getPendingReminderOffsets,
  getReminderFireAt,
} from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { Warranty } from '@/warranties/domain/entities/warranty.entity';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface SyncRemindersUseCaseDependencies {
  repository: ReminderRepository;
  warrantyRepository: WarrantyRepository;
  productRepository: ProductRepository;
  settingsRepository: SettingsRepository;
  notificationScheduler: NotificationScheduler;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

// Deja los recordatorios como piden las garantías y la configuración actuales.
export class SyncRemindersUseCase {
  private readonly repository: ReminderRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly productRepository: ProductRepository;
  private readonly settingsRepository: SettingsRepository;
  private readonly notificationScheduler: NotificationScheduler;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    warrantyRepository,
    productRepository,
    settingsRepository,
    notificationScheduler,
    idGenerator,
    dateProvider,
  }: SyncRemindersUseCaseDependencies) {
    this.repository = repository;
    this.warrantyRepository = warrantyRepository;
    this.productRepository = productRepository;
    this.settingsRepository = settingsRepository;
    this.notificationScheduler = notificationScheduler;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(): Promise<void> {
    const settings = (await this.settingsRepository.find()) ?? Settings.createDefault();
    const today = this.dateProvider.today();

    for (const warranty of await this.warrantyRepository.findAll()) {
      const offsetsDays =
        settings.notificationsEnabled && !warranty.isArchived
          ? getPendingReminderOffsets(warranty, [...new Set(settings.reminderOffsetsDays)], today)
          : [];
      const reminders = await this.repository.findByWarrantyId(warranty.id);

      await this.closeOutdated(warranty, reminders, offsetsDays, today);
      await this.scheduleMissing(warranty, reminders, offsetsDays, today);
    }
  }

  // Marca como enviados los que ya pasaron y elimina los programados que ya no corresponden.
  private async closeOutdated(
    warranty: Warranty,
    reminders: Reminder[],
    offsetsDays: number[],
    today: IsoDate,
  ): Promise<void> {
    for (const reminder of reminders) {
      if (reminder.status !== 'scheduled') continue;

      if (reminder.fireAt < today) {
        await this.repository.save(Reminder.create({ ...reminder, status: 'sent' }));
      } else if (!offsetsDays.some((offsetDays) => isReminderFor(reminder, warranty, offsetDays))) {
        if (reminder.notificationId)
          await this.notificationScheduler.cancel(reminder.notificationId);

        await this.repository.delete(reminder.id);
      }
    }
  }

  // Un recordatorio que el usuario canceló cuenta como existente: no se vuelve a programar.
  private async scheduleMissing(
    warranty: Warranty,
    reminders: Reminder[],
    offsetsDays: number[],
    today: IsoDate,
  ): Promise<void> {
    const missingOffsets = offsetsDays.filter(
      (offsetDays) => !reminders.some((reminder) => isReminderFor(reminder, warranty, offsetDays)),
    );

    if (missingOffsets.length === 0) return;

    const product = await this.productRepository.findById(warranty.productId);

    // El producto, y con él la garantía, pudo eliminarse durante la sincronización.
    if (!product) return;

    for (const offsetDays of missingOffsets) {
      const reminder = Reminder.createForWarranty(warranty, {
        id: this.idGenerator.generate(),
        offsetDays,
        createdAt: today,
      });
      const notificationId = await this.notificationScheduler.schedule(reminder, product);

      await this.repository.save(Reminder.create({ ...reminder, notificationId }));
    }
  }
}

function isReminderFor(reminder: Reminder, warranty: Warranty, offsetDays: number): boolean {
  return (
    reminder.offsetDays === offsetDays &&
    reminder.fireAt === getReminderFireAt(warranty, offsetDays)
  );
}
