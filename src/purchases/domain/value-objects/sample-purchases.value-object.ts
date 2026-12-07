import type { PurchaseRecord } from '@/purchases/domain/value-objects/purchase-backup.value-object';
import { reminderOffsetOptions } from '@/reminders/domain/entities/reminder.entity';
import {
  addMonths,
  daysBetween,
  subtractDays,
  type IsoDate,
} from '@/shared/domain/value-objects/iso-date.value-object';

type Extension = Omit<PurchaseRecord['warranties'][number], 'startDate'>;

// Día para el que se escribieron las fechas de abajo.
const referenceDate = '2026-11-19';

const policy: Extension = { type: 'extended', provider: 'Falabella Extendida', durationMonths: 12 };
const extraMonths: Extension = { type: 'store', provider: 'Trek Store', durationMonths: 12 };

// Producto, tienda, categoría, fecha de compra, precio, meses de garantía y extensión.
const samples: [string, string, string, IsoDate, number, number, Extension?][] = [
  ['Refrigerador Samsung No Frost', 'Falabella', 'Electrodomésticos', '2024-11-28', 649990, 12, policy],
  ['MacBook Air M3', 'Apple Store', 'Tecnología', '2025-12-10', 1299990, 12],
  ['iPhone 16', 'Entel', 'Tecnología', '2026-01-15', 999990, 12],
  ['Lavadora LG 9 kg', 'Ripley', 'Electrodomésticos', '2025-03-15', 459990, 24],
  ['Taladro Bosch GSB 13', 'Sodimac', 'Herramientas', '2026-09-01', 89990, 24],
  ['Bicicleta Trek Marlin 5', 'Trek Store', 'Deportes', '2026-04-10', 549990, 12, extraMonths],
  ['Audífonos Sony WH-1000XM5', 'Paris', 'Tecnología', '2025-06-03', 329990, 12],
  ['Sofá modular 3 cuerpos', 'Homy', 'Hogar', '2026-02-20', 789990, 6],
];

// Mueve las fechas para que, cualquier día, haya compras vigentes, por vencer y vencidas.
export function createSamplePurchases(today: IsoDate): PurchaseRecord[] {
  const elapsedDays = daysBetween(referenceDate, today);

  return samples.map(([product, store, category, date, price, durationMonths, extension], index) => {
    const purchaseDate = subtractDays(date, -elapsedDays);

    return {
      id: `e0000000-0000-4000-a000-00000000000${index + 1}`,
      product,
      store,
      category,
      purchaseDate,
      price: { amountCents: price * 100, currency: 'CLP' },
      warranties: [
        { type: 'manufacturer', provider: 'Fabricante', startDate: purchaseDate, durationMonths },
        ...(extension ? [{ ...extension, startDate: addMonths(purchaseDate, durationMonths) }] : []),
      ],
      reminderOffsetsDays: [...reminderOffsetOptions],
    };
  });
}
