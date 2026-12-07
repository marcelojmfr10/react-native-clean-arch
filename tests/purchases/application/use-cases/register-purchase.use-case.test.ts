import { beforeEach, describe, expect, test } from 'vitest';

import { FindAllPurchasesUseCase } from '@/purchases/application/use-cases/find-all-purchases.use-case';
import { RegisterPurchaseUseCase } from '@/purchases/application/use-cases/register-purchase.use-case';
import { NotFoundError, ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  CATEGORY_ID,
  MISSING_ID,
  STORE_ID,
  createStore,
} from '../../../shared/infrastructure/sqlite/test-entities';
import {
  createPurchaseDependencies,
  type TestPurchaseDependencies,
} from './test-purchase-dependencies';

const input = {
  productName: 'Hervidor',
  storeName: 'Falabella',
  categoryId: CATEGORY_ID,
  purchaseDate: '2026-02-01',
  price: { amountCents: 3499000, currency: 'CLP' as const },
  warrantyMonths: 12,
};

describe('RegisterPurchaseUseCase', () => {
  let dependencies: TestPurchaseDependencies;
  let useCase: RegisterPurchaseUseCase;

  beforeEach(async () => {
    dependencies = await createPurchaseDependencies('2026-02-01');
    useCase = new RegisterPurchaseUseCase(dependencies);
  });

  test('guarda la compra con su garantía y programa los avisos de la configuración', async () => {
    const { purchase, remindersScheduled } = await useCase.execute(input);
    const reminders = await dependencies.reminderRepository.findByStatus('scheduled');

    expect(await new FindAllPurchasesUseCase(dependencies).execute()).toEqual([purchase]);
    expect(purchase.currentWarranty).toMatchObject({
      type: 'manufacturer',
      endDate: '2027-02-01',
    });
    expect(remindersScheduled).toBe(true);
    expect(reminders.map(({ fireAt }) => fireAt).sort()).toEqual(['2027-01-02', '2027-01-25']);
  });

  test('reutiliza la tienda sin distinguir mayúsculas', async () => {
    await dependencies.storeRepository.save(createStore({ name: 'Falabella' }));

    const { purchase } = await useCase.execute({ ...input, storeName: ' FALABELLA ' });

    expect(purchase.store?.id).toBe(STORE_ID);
    expect(await dependencies.storeRepository.findAll()).toHaveLength(1);
  });

  test('guarda la compra aunque no haya permiso para los avisos', async () => {
    dependencies.notificationScheduler.schedule.mockRejectedValue(new Error('sin permiso'));

    expect(await useCase.execute(input)).toMatchObject({ remindersScheduled: false });
    expect(await dependencies.repository.findAll()).toHaveLength(1);
  });

  test.each([
    [{ purchaseDate: '2026-02-02' }, new ValidationError('La fecha no puede ser futura')],
    [
      { price: { amountCents: 0, currency: 'CLP' as const } },
      new ValidationError('El precio debe ser mayor a 0'),
    ],
    [{ categoryId: MISSING_ID }, new NotFoundError('Categoría no encontrada')],
  ])('rechaza %j', async (changes, error) => {
    await expect(useCase.execute({ ...input, ...changes })).rejects.toThrow(error);
    expect(await dependencies.repository.findAll()).toEqual([]);
  });
});
