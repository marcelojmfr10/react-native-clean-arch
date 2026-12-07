import { getPurchaseStatus, type Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { Reminder } from '@/reminders/domain/entities/reminder.entity';
import { daysBetween, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import type { CurrencyCode, Money } from '@/shared/domain/value-objects/money.value-object';
import type { WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';

const upcomingReminderDays = 30;

export interface PurchaseSummary {
  total: number;
  countByStatus: Record<WarrantyStatus, number>;
  // Precio de las compras sin vencer. Las monedas no se mezclan: hay un total por cada una, y el
  // primero es siempre el de la moneda pedida, aunque sea 0.
  protectedAmounts: Money[];
  expiringThisMonth: number;
  upcomingReminders: number;
}

export function summarizePurchases(
  purchases: readonly Purchase[],
  scheduledReminders: readonly Reminder[],
  options: { today: IsoDate; thresholdDays: number; currency: CurrencyCode },
): PurchaseSummary {
  const { today, thresholdDays, currency } = options;
  const countByStatus = { active: 0, expiring: 0, expired: 0 };
  const centsByCurrency = new Map<CurrencyCode, number>([[currency, 0]]);
  let expiringThisMonth = 0;

  for (const purchase of purchases) {
    const price = purchase.product.purchasePrice;
    const status = getPurchaseStatus(purchase, today, thresholdDays);

    countByStatus[status]++;

    if (status === 'expired') continue;

    if (price)
      centsByCurrency.set(
        price.currency,
        (centsByCurrency.get(price.currency) ?? 0) + price.amountCents,
      );

    if (purchase.currentWarranty.endDate.slice(0, 7) === today.slice(0, 7)) expiringThisMonth++;
  }

  return {
    total: purchases.length,
    countByStatus,
    protectedAmounts: [...centsByCurrency].map(([code, amountCents]) => ({
      amountCents,
      currency: code,
    })),
    expiringThisMonth,
    upcomingReminders: scheduledReminders.filter(({ fireAt }) => {
      const days = daysBetween(today, fireAt);
      return days >= 0 && days <= upcomingReminderDays;
    }).length,
  };
}
