import { vi } from 'vitest';

import type { StoredFile } from '@/attachments/domain/services/file.storage';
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

// Guarda cada archivo como stored/<nombre>.
export const createFileStorageSpy = () => ({
  save: vi.fn(
    async (_sourceUri: string, fileName: string): Promise<StoredFile> => ({
      uri: `stored/${fileName}`,
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
    }),
  ),
  resolve: vi.fn((uri: string) => `file:///docs/${uri}`),
  readAsDataUrl: vi.fn(async (uri: string) => `data:image/jpeg;base64,${uri}`),
  delete: vi.fn(async (_uri: string): Promise<void> => undefined),
});
