import { beforeEach, describe, expect, test, vi } from 'vitest';

import { CreateSystemCategoriesUseCase } from '@/categories/application/use-cases/create-system-categories.use-case';
import { CreateBackupUseCase } from '@/purchases/application/use-cases/create-backup.use-case';
import { PickBackupUseCase } from '@/purchases/application/use-cases/pick-backup.use-case';
import { RestorePurchasesUseCase } from '@/purchases/application/use-cases/restore-purchases.use-case';
import type { PurchaseRecord } from '@/purchases/domain/value-objects/purchase-backup.value-object';
import { createSamplePurchases } from '@/purchases/domain/value-objects/sample-purchases.value-object';
import { summarizePurchases } from '@/purchases/domain/value-objects/purchase-summary.value-object';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import { createAttachment, createReminder } from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';
import {
  createPurchaseDependencies,
  type TestPurchaseDependencies,
} from './test-purchase-dependencies';

const today = '2026-12-07';

describe('RestorePurchasesUseCase', () => {
  let dependencies: TestPurchaseDependencies;
  let useCase: RestorePurchasesUseCase;
  const previous = createTestPurchase({ number: 1 });

  beforeEach(async () => {
    dependencies = await createPurchaseDependencies(today);
    useCase = new RestorePurchasesUseCase(dependencies);
    await new CreateSystemCategoriesUseCase({
      ...dependencies,
      repository: dependencies.categoryRepository,
    }).execute();
    await dependencies.repository.save(previous);
  });

  test('los ejemplos dan, cualquier día, el resumen del prototipo', async () => {
    expect(await useCase.execute(createSamplePurchases(today))).toBe(8);

    const purchases = await dependencies.repository.findAll();
    const options = { today, thresholdDays: 30, currency: 'CLP' } as const;

    expect(summarizePurchases(purchases, [], options)).toMatchObject({
      total: 8,
      countByStatus: { active: 4, expiring: 2, expired: 2 },
      protectedAmounts: [{ amountCents: 404994000, currency: 'CLP' }],
    });
  });

  test('al reemplazar una compra cancela sus avisos y elimina su recibo', async () => {
    await dependencies.reminderRepository.save(
      createReminder({ warrantyId: previous.currentWarranty.id, notificationId: 'anterior' }),
    );
    await dependencies.attachmentRepository.save(
      createAttachment({ ownerId: previous.product.id, fileUri: 'stored/recibo.jpg' }),
    );

    await useCase.execute(createSamplePurchases(today));

    expect(await dependencies.repository.findByProductId(previous.product.id)).toBeUndefined();
    expect(dependencies.notificationScheduler.cancel).toHaveBeenCalledWith('anterior');
    expect(dependencies.fileStorage.delete).toHaveBeenCalledWith('stored/recibo.jpg');
  });

  test('omite los registros no válidos', async () => {
    const [valid, other] = createSamplePurchases(today);
    const invalid = [{ ...other, category: 'Otra' }, {}, null] as PurchaseRecord[];

    expect(await useCase.execute([valid, ...invalid])).toBe(1);
  });

  test('conserva las compras si ningún registro es válido', async () => {
    await expect(useCase.execute([{} as PurchaseRecord])).rejects.toThrow(
      new ValidationError('El respaldo no tiene ninguna compra válida'),
    );
    expect(await dependencies.repository.findAll()).toEqual([previous]);
  });

  test('un respaldo creado por la app recupera las mismas compras', async () => {
    const shareJson = vi.fn(async (_fileName: string, _content: string) => undefined);
    const fileSharer = { shareJson, sharePdf: vi.fn() };
    await useCase.execute(createSamplePurchases(today));

    expect(await new CreateBackupUseCase({ ...dependencies, fileSharer }).execute()).toBe(8);

    const [fileName, content] = shareJson.mock.calls[0];
    const filePicker = { pickJson: async () => content };
    const records = await new PickBackupUseCase({ filePicker }).execute();

    expect(fileName).toBe(`garantias-respaldo-${today}.json`);
    expect(records).toHaveLength(8);
    expect(await useCase.execute(records ?? [])).toBe(8);
  });

  test('sin archivo elegido no hay respaldo', async () => {
    const filePicker = { pickJson: async () => undefined };

    expect(await new PickBackupUseCase({ filePicker }).execute()).toBeUndefined();
  });
});
