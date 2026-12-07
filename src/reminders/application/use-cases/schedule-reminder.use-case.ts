import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { ReminderRepository } from '@/reminders/domain/repositories/reminder.repository';
import type { NotificationScheduler } from '@/reminders/domain/services/notification.scheduler';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface ScheduleReminderUseCaseDependencies {
  repository: ReminderRepository;
  warrantyRepository: WarrantyRepository;
  productRepository: ProductRepository;
  notificationScheduler: NotificationScheduler;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

// Activa un aviso de una garantía, también si el usuario lo había cancelado antes.
export class ScheduleReminderUseCase {
  private readonly repository: ReminderRepository;
  private readonly warrantyRepository: WarrantyRepository;
  private readonly productRepository: ProductRepository;
  private readonly notificationScheduler: NotificationScheduler;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    warrantyRepository,
    productRepository,
    notificationScheduler,
    idGenerator,
    dateProvider,
  }: ScheduleReminderUseCaseDependencies) {
    this.repository = repository;
    this.warrantyRepository = warrantyRepository;
    this.productRepository = productRepository;
    this.notificationScheduler = notificationScheduler;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(input: { warrantyId: string; offsetDays: number }): Promise<Reminder> {
    const warranty = await this.warrantyRepository.findById(normalizedId(input.warrantyId));

    if (!warranty) throw new NotFoundError('Garantía no encontrada');

    const product = await this.productRepository.findById(warranty.productId);

    if (!product) throw new NotFoundError('Producto no encontrado');

    const today = this.dateProvider.today();
    const current = (await this.repository.findByWarrantyId(warranty.id)).find(
      ({ offsetDays }) => offsetDays === input.offsetDays,
    );

    if (current?.status === 'scheduled') return current;

    const reminder = Reminder.createForWarranty(warranty, {
      id: current?.id ?? this.idGenerator.generate(),
      offsetDays: input.offsetDays,
      createdAt: current?.createdAt ?? today,
    });

    if (reminder.fireAt < today) throw new ValidationError('Esa fecha ya pasó');

    const notificationId = await this.notificationScheduler.schedule(reminder, product);
    const scheduled = Reminder.create({ ...reminder, notificationId });

    await this.repository.save(scheduled);

    return scheduled;
  }
}
