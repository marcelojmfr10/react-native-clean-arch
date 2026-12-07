import { describe, expect, test } from 'vitest';

import { Reminder } from '@/reminders/domain/entities/reminder.entity';
import {
  toReminder,
  toReminderRow,
  type ReminderRow,
} from '@/reminders/infrastructure/mappers/reminder.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  REMINDER_ID,
  WARRANTY_ID,
  createReminder,
} from '../../../shared/infrastructure/sqlite/test-entities';

const row: ReminderRow = {
  id: REMINDER_ID,
  warranty_id: WARRANTY_ID,
  offset_days: 30,
  fire_at: '2026-12-11',
  notification_id: 'n-1',
  status: 'sent',
  created_at: '2026-01-15',
};

describe('Reminder Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const reminder = toReminder(row);

    expect(reminder).toBeInstanceOf(Reminder);
    expect(reminder).toEqual(createReminder({ notificationId: 'n-1', status: 'sent' }));
  });

  test('convierte la entidad en la fila', () => {
    expect(toReminderRow(createReminder({ notificationId: 'n-1', status: 'sent' }))).toEqual(row);
  });

  test('convierte en ambos sentidos solo con los datos obligatorios', () => {
    const minimalRow: ReminderRow = { ...row, notification_id: null, status: 'scheduled' };

    expect(toReminder(minimalRow)).toEqual(createReminder());
    expect(toReminderRow(createReminder())).toEqual(minimalRow);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toReminder({ ...row, offset_days: -1 })).toThrow(
      new ValidationError('El offsetDays debe ser un número entero mayor o igual a 0'),
    );
  });
});
