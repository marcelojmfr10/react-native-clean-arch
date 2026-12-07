import { describe, expect, test } from 'vitest';

import {
  getPendingReminderOffsets,
  getReminderFireAt,
  Reminder,
  type CreateReminderData,
  type ReminderStatus,
} from '@/reminders/domain/entities/reminder.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const WARRANTY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const validData: CreateReminderData = {
  id: ID,
  warrantyId: WARRANTY_ID,
  offsetDays: 30,
  fireAt: '2026-12-01',
  createdAt: '2026-01-15',
};

const warranty = { id: WARRANTY_ID, endDate: '2026-12-31' };
const offsetDaysError = new ValidationError(
  'El offsetDays debe ser un número entero mayor o igual a 0',
);

describe('Reminder Entity', () => {
  describe('create', () => {
    test('crea un recordatorio con los datos recibidos', () => {
      const data: CreateReminderData = {
        ...validData,
        notificationId: 'notification-1',
        status: 'sent',
      };

      const reminder = Reminder.create(data);

      expect(reminder).toBeInstanceOf(Reminder);
      expect({ ...reminder }).toEqual(data);
    });

    test('queda programado y sin notificación por defecto', () => {
      const reminder = Reminder.create(validData);

      expect(reminder.status).toBe('scheduled');
      expect(reminder.notificationId).toBeUndefined();
    });

    test('normaliza los ids', () => {
      const reminder = Reminder.create({
        ...validData,
        id: ` ${ID.toUpperCase()} `,
        warrantyId: ` ${WARRANTY_ID.toUpperCase()} `,
        notificationId: '  Notification-1  ',
      });

      expect(reminder.id).toBe(ID);
      expect(reminder.warrantyId).toBe(WARRANTY_ID);
      expect(reminder.notificationId).toBe('Notification-1');
    });

    test('deja notificationId sin valor cuando llega vacío', () => {
      expect(
        Reminder.create({ ...validData, notificationId: '   ' }).notificationId,
      ).toBeUndefined();
    });

    test.each<ReminderStatus>(['scheduled', 'sent', 'cancelled'])(
      'acepta el status %j',
      (status) => {
        expect(Reminder.create({ ...validData, status }).status).toBe(status);
      },
    );

    test('rechaza un status desconocido', () => {
      expect(() => Reminder.create({ ...validData, status: 'failed' as ReminderStatus })).toThrow(
        new ValidationError('El status failed no es válido'),
      );
    });

    test('acepta un offsetDays de 0', () => {
      expect(Reminder.create({ ...validData, offsetDays: 0 }).offsetDays).toBe(0);
    });

    test.each([-1, 1.5, Number.NaN])('rechaza un offsetDays de %d', (offsetDays) => {
      expect(() => Reminder.create({ ...validData, offsetDays })).toThrow(offsetDaysError);
    });

    test.each(['id', 'warrantyId'] as const)('rechaza un %s que no es UUID', (field) => {
      expect(() => Reminder.create({ ...validData, [field]: 'abc' })).toThrow(
        new ValidationError(`El ${field} debe ser un UUID válido`),
      );
    });

    test.each(['fireAt', 'createdAt'] as const)('rechaza una fecha inválida en %s', (field) => {
      expect(() => Reminder.create({ ...validData, [field]: '2026-02-30' })).toThrow(
        new ValidationError(`El campo ${field} debe ser una fecha válida con formato YYYY-MM-DD`),
      );
    });

    test('impide modificar sus datos en ejecución', () => {
      const reminder = Reminder.create(validData);

      expect(Reflect.set(reminder, 'status', 'sent')).toBe(false);
      expect(reminder.status).toBe('scheduled');
    });
  });

  describe('createForWarranty', () => {
    test('toma la garantía recibida y calcula la fecha de aviso', () => {
      const reminder = Reminder.createForWarranty(warranty, {
        id: ID,
        offsetDays: 30,
        createdAt: '2026-01-15',
      });

      expect(reminder).toBeInstanceOf(Reminder);
      expect(reminder.warrantyId).toBe(WARRANTY_ID);
      expect(reminder.offsetDays).toBe(30);
      expect(reminder.fireAt).toBe('2026-12-01');
      expect(reminder.status).toBe('scheduled');
    });

    test('rechaza un offsetDays negativo', () => {
      expect(() =>
        Reminder.createForWarranty(warranty, {
          id: ID,
          offsetDays: -1,
          createdAt: '2026-01-15',
        }),
      ).toThrow(offsetDaysError);
    });
  });
});

describe('getReminderFireAt', () => {
  test.each([
    [0, '2026-12-31'],
    [1, '2026-12-30'],
    [31, '2026-11-30'],
    [365, '2025-12-31'],
  ])('con %d días de anticipación avisa el %s', (offsetDays, expected) => {
    expect(getReminderFireAt(warranty, offsetDays)).toBe(expected);
  });

  test.each([-1, 1.5, Number.NaN])('rechaza un offsetDays de %d', (offsetDays) => {
    expect(() => getReminderFireAt(warranty, offsetDays)).toThrow(offsetDaysError);
  });
});

describe('getPendingReminderOffsets', () => {
  const offsetsDays = [30, 7, 1];

  test.each([
    { description: 'conserva todos si ninguno ha pasado', today: '2026-11-01', expected: [30, 7, 1] },
    { description: 'conserva el aviso de hoy', today: '2026-12-24', expected: [7, 1] },
    { description: 'omite el aviso de ayer', today: '2026-12-25', expected: [1] },
    { description: 'no deja ninguno si todos pasaron', today: '2026-12-31', expected: [] },
  ])('$description', ({ today, expected }) => {
    expect(getPendingReminderOffsets(warranty, offsetsDays, today)).toEqual(expected);
  });

  test('devuelve una lista vacía cuando no hay avisos configurados', () => {
    expect(getPendingReminderOffsets(warranty, [], '2026-11-01')).toEqual([]);
  });
});
