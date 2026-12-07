import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindRemindersByWarrantyIdUseCaseDependencies {
  repository: ReminderRepository;
}

export class FindRemindersByWarrantyIdUseCase {
  private readonly repository: ReminderRepository;

  constructor({ repository }: FindRemindersByWarrantyIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(warrantyId: string): Promise<Reminder[]> {
    return this.repository.findByWarrantyId(normalizedId(warrantyId));
  }
}
