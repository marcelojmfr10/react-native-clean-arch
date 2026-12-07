import { vi } from 'vitest';

import type { Product } from '@/products/domain/entities/product.entity';
import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import type { IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

import { testId } from '../../infrastructure/sqlite/test-entities';

// Genera testId(1), testId(2)...
export const createIdGeneratorStub = () => {
  let count = 0;
  return { generate: vi.fn(() => testId(++count)) };
};

export const createDateProviderStub = (today: IsoDate) => ({ today: vi.fn(() => today) });

// Las notificaciones reciben los ids notification-1, notification-2...
export const createNotificationSchedulerSpy = () => {
  let count = 0;
  return {
    schedule: vi.fn(
      async (_reminder: Reminder, _product: Product): Promise<string> => `notification-${++count}`,
    ),
    cancel: vi.fn(async (_notificationId: string): Promise<void> => undefined),
  };
};
