import type { Product } from '@/products/domain/entities/product.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseDurationMonths } from '@/shared/domain/value-objects/duration-months.value-object';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import {
  addMonths,
  daysBetween,
  parseIsoDate,
  type IsoDate,
} from '@/shared/domain/value-objects/iso-date.value-object';
import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';

const warrantyTypes = ['manufacturer', 'store', 'extended'] as const;
export type WarrantyType = (typeof warrantyTypes)[number];

// Se calcula con getWarrantyStatus, nunca se guarda.
export type WarrantyStatus = 'active' | 'expiring' | 'expired';

export interface CreateWarrantyData {
  id: string;
  productId: string;
  type: WarrantyType;
  provider: string;
  startDate: IsoDate;
  durationMonths: number;
  policyNumber?: string;
  coverage?: string;
  contactPhone?: string;
  contactEmail?: string;
  isArchived?: boolean;
  createdAt: IsoDate;
  updatedAt?: IsoDate;
}

export class Warranty {
  readonly id: string;
  readonly productId: string;
  readonly type: WarrantyType;
  readonly provider: string;
  readonly startDate: IsoDate;
  readonly durationMonths: number;
  // Último día de cobertura: startDate + durationMonths.
  readonly endDate: IsoDate;
  readonly policyNumber?: string;
  readonly coverage?: string;
  readonly contactPhone?: string;
  readonly contactEmail?: string;
  readonly isArchived: boolean;
  readonly createdAt: IsoDate;
  readonly updatedAt: IsoDate;

  private constructor(
    warranty: CreateWarrantyData & { endDate: IsoDate; isArchived: boolean; updatedAt: IsoDate },
  ) {
    this.id = warranty.id;
    this.productId = warranty.productId;
    this.type = warranty.type;
    this.provider = warranty.provider;
    this.startDate = warranty.startDate;
    this.durationMonths = warranty.durationMonths;
    this.endDate = warranty.endDate;
    this.policyNumber = warranty.policyNumber;
    this.coverage = warranty.coverage;
    this.contactPhone = warranty.contactPhone;
    this.contactEmail = warranty.contactEmail;
    this.isArchived = warranty.isArchived;
    this.createdAt = warranty.createdAt;
    this.updatedAt = warranty.updatedAt;

    Object.freeze(this);
  }

  // Valida la garantía por sí sola; sirve para reconstruirla desde el almacenamiento.
  static create(input: CreateWarrantyData): Warranty {
    const cleanProvider = input.provider.trim();
    const startDate = parseIsoDate(input.startDate, 'startDate');
    const durationMonths = parseDurationMonths(input.durationMonths);

    if (!warrantyTypes.includes(input.type))
      throw new ValidationError(`El tipo de garantía ${input.type} no es válido`);

    if (!cleanProvider) throw new ValidationError('El proveedor de la garantía es obligatorio');

    return new Warranty({
      id: parseEntityId(input.id),
      productId: parseEntityId(input.productId, 'productId'),
      type: input.type,
      provider: cleanProvider,
      startDate,
      durationMonths,
      endDate: addMonths(startDate, durationMonths),
      policyNumber: normalizedOptionalText(input.policyNumber),
      coverage: normalizedOptionalText(input.coverage),
      contactPhone: normalizedOptionalText(input.contactPhone),
      contactEmail: normalizedOptionalText(input.contactEmail),
      isArchived: input.isArchived ?? false,
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
      updatedAt: parseIsoDate(input.updatedAt ?? input.createdAt, 'updatedAt'),
    });
  }

  // Para registrar o editar: además comprueba la garantía contra la compra de su producto.
  static createForProduct(
    product: Pick<Product, 'id' | 'purchaseDate'>,
    input: Omit<CreateWarrantyData, 'productId'>,
  ): Warranty {
    const warranty = Warranty.create({ ...input, productId: product.id });

    if (warranty.startDate < product.purchaseDate)
      throw new ValidationError(
        'La garantía no puede empezar antes de la fecha de compra del producto',
      );

    return warranty;
  }
}

// El día de endDate la garantía todavía cubre.
export function isWarrantyExpired(warranty: Pick<Warranty, 'endDate'>, today: IsoDate): boolean {
  return today > warranty.endDate;
}

// thresholdDays viene de Settings.expiringThresholdDays.
export function getWarrantyStatus(
  warranty: Pick<Warranty, 'endDate'>,
  today: IsoDate,
  thresholdDays: number,
): WarrantyStatus {
  if (isWarrantyExpired(warranty, today)) return 'expired';

  return daysBetween(today, warranty.endDate) <= thresholdDays ? 'expiring' : 'active';
}
