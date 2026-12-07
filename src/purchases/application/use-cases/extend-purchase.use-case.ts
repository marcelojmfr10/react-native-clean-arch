import type { ExtendPurchaseData, Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';
import {
  scheduleReminders,
  type ScheduleRemindersDependencies,
} from '@/reminders/application/services/schedule-reminders';
import { Reminder, reminderOffsetOptions } from '@/reminders/domain/entities/reminder.entity';
import { Settings } from '@/settings/domain/entities/settings.entity';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface ExtendPurchaseUseCaseDependencies extends ScheduleRemindersDependencies {
  repository: PurchaseRepository;
  settingsRepository: SettingsRepository;
}

export type ExtendPurchaseInput = Omit<ExtendPurchaseData, 'id' | 'createdAt'> & {
  productId: string;
};

// Agrega una garantía al final de las que ya tiene la compra y mueve los avisos al nuevo vencimiento.
export class ExtendPurchaseUseCase {
  private readonly repository: PurchaseRepository;
  private readonly settingsRepository: SettingsRepository;
  private readonly scheduling: ScheduleRemindersDependencies;

  constructor({ repository, settingsRepository, ...scheduling }: ExtendPurchaseUseCaseDependencies) {
    this.repository = repository;
    this.settingsRepository = settingsRepository;
    this.scheduling = scheduling;
  }

  async execute({ productId, ...extension }: ExtendPurchaseInput): Promise<Purchase> {
    const { idGenerator, dateProvider } = this.scheduling;
    const current = await this.repository.findByProductId(normalizedId(productId));

    if (!current) throw new NotFoundError('Compra no encontrada');

    const purchase = current.extend({
      ...extension,
      id: idGenerator.generate(),
      createdAt: dateProvider.today(),
    });

    await this.repository.save(purchase);
    await this.moveReminders(current, purchase);

    return purchase;
  }

  // Un aviso que el usuario canceló sigue cancelado. Uno que nunca se programó, porque su fecha ya
  // había pasado, sigue la configuración.
  private async moveReminders(current: Purchase, purchase: Purchase): Promise<void> {
    const { reminderRepository, notificationScheduler, idGenerator, dateProvider } = this.scheduling;
    const settings = (await this.settingsRepository.find()) ?? Settings.createDefault();
    const reminders = await reminderRepository.findByWarrantyId(current.currentWarranty.id);
    const enabledOffsets: number[] = [];

    for (const offsetDays of reminderOffsetOptions) {
      const reminder = reminders.find((other) => other.offsetDays === offsetDays);

      if (reminder?.status === 'cancelled')
        await reminderRepository.save(
          Reminder.createForWarranty(purchase.currentWarranty, {
            id: idGenerator.generate(),
            offsetDays,
            status: 'cancelled',
            createdAt: dateProvider.today(),
          }),
        );
      else if (reminder || settings.reminderOffsetsDays.includes(offsetDays))
        enabledOffsets.push(offsetDays);
    }

    for (const reminder of reminders) {
      if (reminder.status !== 'scheduled') continue;

      if (reminder.notificationId) await notificationScheduler.cancel(reminder.notificationId);

      await reminderRepository.delete(reminder.id);
    }

    await scheduleReminders(
      this.scheduling,
      purchase.product,
      purchase.currentWarranty,
      enabledOffsets,
    );
  }
}
