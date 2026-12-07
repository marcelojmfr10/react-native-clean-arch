import { beforeEach, describe, expect, test } from 'vitest';

import { SyncRemindersUseCase } from '@/reminders/application/use-cases/sync-reminders.use-case';
import { Settings, type CreateSettingsData } from '@/settings/domain/entities/settings.entity';

import {
  createDateProviderStub,
  createIdGeneratorStub,
  createNotificationSchedulerSpy,
} from '../../../shared/domain/services/test-services';
import { createTestDatabase } from '../../../shared/infrastructure/sqlite/test-database';
import {
  WARRANTY_ID,
  createCategory,
  createProduct,
  createReminder,
  createRepositories,
  createWarranty,
  testId,
  type TestRepositories,
} from '../../../shared/infrastructure/sqlite/test-entities';

describe('SyncRemindersUseCase', () => {
  let repositories: TestRepositories;
  let notificationScheduler: ReturnType<typeof createNotificationSchedulerSpy>;
  let dateProvider: ReturnType<typeof createDateProviderStub>;
  let useCase: SyncRemindersUseCase;

  beforeEach(async () => {
    repositories = createRepositories(await createTestDatabase());
    notificationScheduler = createNotificationSchedulerSpy();
    dateProvider = createDateProviderStub('2026-02-01');
    useCase = new SyncRemindersUseCase({
      repository: repositories.reminders,
      warrantyRepository: repositories.warranties,
      productRepository: repositories.products,
      settingsRepository: repositories.settings,
      notificationScheduler,
      idGenerator: createIdGeneratorStub(),
      dateProvider,
    });
    await repositories.categories.save(createCategory());
    await repositories.products.save(createProduct());
    await repositories.warranties.save(createWarranty());
    await saveSettings({ reminderOffsetsDays: [30, 7, 1] });
  });

  const saveSettings = (data: Partial<CreateSettingsData>) =>
    repositories.settings.save(Settings.create({ ...Settings.createDefault(), ...data }));

  const findReminders = async () =>
    (await repositories.reminders.findByWarrantyId(WARRANTY_ID)).map(
      ({ offsetDays, fireAt, status, notificationId }) => ({
        offsetDays,
        fireAt,
        status,
        notificationId,
      }),
    );

  // La garantía de prueba vence el 2027-01-10.
  test('programa los recordatorios de la configuración', async () => {
    await useCase.execute();

    await expect(findReminders()).resolves.toEqual([
      {
        offsetDays: 30,
        fireAt: '2026-12-11',
        status: 'scheduled',
        notificationId: 'notification-1',
      },
      {
        offsetDays: 7,
        fireAt: '2027-01-03',
        status: 'scheduled',
        notificationId: 'notification-2',
      },
      {
        offsetDays: 1,
        fireAt: '2027-01-09',
        status: 'scheduled',
        notificationId: 'notification-3',
      },
    ]);
    expect(notificationScheduler.schedule).toHaveBeenCalledWith(
      createReminder({ id: testId(1), createdAt: '2026-02-01' }),
      createProduct(),
    );
  });

  test('no duplica nada al repetirse', async () => {
    await useCase.execute();
    const reminders = await findReminders();

    await useCase.execute();

    await expect(findReminders()).resolves.toEqual(reminders);
    expect(notificationScheduler.schedule).toHaveBeenCalledTimes(3);
    expect(notificationScheduler.cancel).not.toHaveBeenCalled();
  });

  test('programa una sola vez los días repetidos en la configuración', async () => {
    await saveSettings({ reminderOffsetsDays: [7, 7] });

    await useCase.execute();

    await expect(findReminders()).resolves.toHaveLength(1);
  });

  test('omite los días que ya pasaron e incluye el de hoy', async () => {
    dateProvider.today.mockReturnValue('2027-01-03');

    await useCase.execute();

    expect((await findReminders()).map(({ offsetDays }) => offsetDays)).toEqual([7, 1]);
  });

  test('marca como enviados los que ya pasaron, pero no el de hoy', async () => {
    await useCase.execute();
    dateProvider.today.mockReturnValue('2027-01-03');

    await useCase.execute();

    expect((await findReminders()).map(({ status }) => status)).toEqual([
      'sent',
      'scheduled',
      'scheduled',
    ]);
    expect(notificationScheduler.cancel).not.toHaveBeenCalled();
  });

  test('reprograma los recordatorios cuando cambia el vencimiento', async () => {
    await saveSettings({ reminderOffsetsDays: [7] });
    await useCase.execute();
    await repositories.warranties.save(createWarranty({ durationMonths: 24 }));

    await useCase.execute();

    expect(notificationScheduler.cancel.mock.calls).toEqual([['notification-1']]);
    await expect(findReminders()).resolves.toEqual([
      {
        offsetDays: 7,
        fireAt: '2028-01-03',
        status: 'scheduled',
        notificationId: 'notification-2',
      },
    ]);
  });

  test('ajusta solo los días que cambian en la configuración', async () => {
    await saveSettings({ reminderOffsetsDays: [30, 7] });
    await useCase.execute();
    await saveSettings({ reminderOffsetsDays: [7, 1] });

    await useCase.execute();

    expect(notificationScheduler.cancel.mock.calls).toEqual([['notification-1']]);
    expect((await findReminders()).map(({ notificationId }) => notificationId)).toEqual([
      'notification-2',
      'notification-3',
    ]);
  });

  test('quita los programados al archivar la garantía y los repone al restaurarla', async () => {
    await useCase.execute();
    await repositories.warranties.save(createWarranty({ isArchived: true }));

    await useCase.execute();

    await expect(findReminders()).resolves.toEqual([]);
    expect(notificationScheduler.cancel).toHaveBeenCalledTimes(3);

    await repositories.warranties.save(createWarranty());
    await useCase.execute();

    await expect(findReminders()).resolves.toHaveLength(3);
  });

  test('quita los programados al desactivar las notificaciones', async () => {
    await useCase.execute();
    await saveSettings({ notificationsEnabled: false });

    await useCase.execute();

    await expect(findReminders()).resolves.toEqual([]);
    expect(notificationScheduler.cancel).toHaveBeenCalledTimes(3);
  });

  test('no vuelve a programar un recordatorio que el usuario canceló', async () => {
    const cancelled = createReminder({ status: 'cancelled' });
    await saveSettings({ reminderOffsetsDays: [30] });
    await repositories.reminders.save(cancelled);

    await useCase.execute();

    await expect(repositories.reminders.findByWarrantyId(WARRANTY_ID)).resolves.toEqual([
      cancelled,
    ]);
    expect(notificationScheduler.schedule).not.toHaveBeenCalled();
  });

  test('no guarda el recordatorio cuando no se puede programar su notificación', async () => {
    const error = new Error('Notificaciones no disponibles');
    notificationScheduler.schedule.mockRejectedValue(error);

    await expect(useCase.execute()).rejects.toBe(error);
    await expect(findReminders()).resolves.toEqual([]);
  });
});
