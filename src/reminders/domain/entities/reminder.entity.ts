import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import {
  parseIsoDate,
  subtractDays,
  type IsoDate,
} from '@/shared/domain/value-objects/iso-date.value-object';
import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';
import type { Warranty } from '@/warranties/domain/entities/warranty.entity';

const reminderStatuses = ['scheduled', 'sent', 'cancelled'] as const;
export type ReminderStatus = (typeof reminderStatuses)[number];

// Avisos que el usuario puede activar o desactivar, en días antes del vencimiento.
export const reminderOffsetOptions: readonly number[] = [30, 7];

export interface CreateReminderData {
  id: string;
  warrantyId: string;
  offsetDays: number;
  fireAt: IsoDate;
  notificationId?: string;
  status?: ReminderStatus;
  createdAt: IsoDate;
}

export class Reminder {
  readonly id: string;
  readonly warrantyId: string;
  readonly offsetDays: number;
  readonly fireAt: IsoDate;
  // Id de la notificación programada, necesario para cancelarla o reprogramarla.
  readonly notificationId?: string;
  readonly status: ReminderStatus;
  readonly createdAt: IsoDate;

  private constructor(reminder: CreateReminderData & { status: ReminderStatus }) {
    this.id = reminder.id;
    this.warrantyId = reminder.warrantyId;
    this.offsetDays = reminder.offsetDays;
    this.fireAt = reminder.fireAt;
    this.notificationId = reminder.notificationId;
    this.status = reminder.status;
    this.createdAt = reminder.createdAt;

    Object.freeze(this);
  }

  // Valida el recordatorio por sí solo; sirve para reconstruirlo desde el almacenamiento.
  static create(input: CreateReminderData): Reminder {
    const { status = 'scheduled' } = input;

    if (!reminderStatuses.includes(status))
      throw new ValidationError(`El status ${status} no es válido`);

    return new Reminder({
      id: parseEntityId(input.id),
      warrantyId: parseEntityId(input.warrantyId, 'warrantyId'),
      offsetDays: parseOffsetDays(input.offsetDays),
      fireAt: parseIsoDate(input.fireAt, 'fireAt'),
      notificationId: normalizedOptionalText(input.notificationId),
      status,
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
    });
  }

  // Para programar uno nuevo: calcula fireAt a partir del vencimiento de la garantía.
  static createForWarranty(
    warranty: Pick<Warranty, 'id' | 'endDate'>,
    input: Omit<CreateReminderData, 'warrantyId' | 'fireAt'>,
  ): Reminder {
    return Reminder.create({
      ...input,
      warrantyId: warranty.id,
      fireAt: getReminderFireAt(warranty, input.offsetDays),
    });
  }
}

function parseOffsetDays(offsetDays: number): number {
  if (!Number.isInteger(offsetDays) || offsetDays < 0)
    throw new ValidationError('El offsetDays debe ser un número entero mayor o igual a 0');

  return offsetDays;
}

export function getReminderFireAt(
  warranty: Pick<Warranty, 'endDate'>,
  offsetDays: number,
): IsoDate {
  return subtractDays(warranty.endDate, parseOffsetDays(offsetDays));
}

// De los días de Settings.reminderOffsetsDays, deja solo los que aún no han pasado.
export function getPendingReminderOffsets(
  warranty: Pick<Warranty, 'endDate'>,
  offsetsDays: readonly number[],
  today: IsoDate,
): number[] {
  return offsetsDays.filter((offsetDays) => getReminderFireAt(warranty, offsetDays) >= today);
}
