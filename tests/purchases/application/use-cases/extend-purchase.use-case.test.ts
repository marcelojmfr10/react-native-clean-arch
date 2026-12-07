import { beforeEach, describe, expect, test } from 'vitest';

import { ExtendPurchaseUseCase } from '@/purchases/application/use-cases/extend-purchase.use-case';
import type { Purchase } from '@/purchases/domain/entities/purchase.entity';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';

import { MISSING_ID, createReminder } from '../../../shared/infrastructure/sqlite/test-entities';
import { createTestPurchase } from '../../test-purchases';
import {
  createPurchaseDependencies,
  type TestPurchaseDependencies,
} from './test-purchase-dependencies';

describe('ExtendPurchaseUseCase', () => {
  let dependencies: TestPurchaseDependencies;
  let useCase: ExtendPurchaseUseCase;
  const purchase = createTestPurchase({ number: 1 });
  const input = { productId: purchase.product.id, type: 'store', durationMonths: 12 } as const;

  beforeEach(async () => {
    dependencies = await createPurchaseDependencies('2026-02-01');
    useCase = new ExtendPurchaseUseCase(dependencies);
    await dependencies.repository.save(purchase);
  });

  const findReminders = async ({ currentWarranty }: Purchase) =>
    (await dependencies.reminderRepository.findByWarrantyId(currentWarranty.id))
      .map(({ offsetDays, status, fireAt }) => ({ offsetDays, status, fireAt }))
      .sort((a, b) => b.offsetDays - a.offsetDays);

  test('agrega la garantía y mueve los avisos al nuevo vencimiento', async () => {
    const warrantyId = purchase.currentWarranty.id;
    await dependencies.reminderRepository.save(
      createReminder({ warrantyId, notificationId: 'anterior' }),
    );

    const extended = await useCase.execute(input);

    expect(await dependencies.repository.findAll()).toEqual([extended]);
    expect(extended.currentWarranty.endDate).toBe('2028-01-10');
    expect(dependencies.notificationScheduler.cancel).toHaveBeenCalledWith('anterior');
    expect(await findReminders(purchase)).toEqual([]);
    expect(await findReminders(extended)).toEqual([
      { offsetDays: 30, status: 'scheduled', fireAt: '2027-12-11' },
      { offsetDays: 7, status: 'scheduled', fireAt: '2028-01-03' },
    ]);
  });

  test('un aviso cancelado sigue cancelado', async () => {
    const warrantyId = purchase.currentWarranty.id;
    await dependencies.reminderRepository.save(createReminder({ warrantyId, status: 'cancelled' }));

    expect(await findReminders(await useCase.execute(input))).toMatchObject([
      { offsetDays: 30, status: 'cancelled' },
      { offsetDays: 7, status: 'scheduled' },
    ]);
  });

  test('falla si la compra no existe', async () => {
    await expect(useCase.execute({ ...input, productId: MISSING_ID })).rejects.toThrow(
      new NotFoundError('Compra no encontrada'),
    );
  });
});
