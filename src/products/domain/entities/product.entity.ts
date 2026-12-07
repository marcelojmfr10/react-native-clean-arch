import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import { parseIsoDate, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { createMoney, type Money } from '@/shared/domain/value-objects/money.value-object';
import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';

export interface CreateProductData {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  categoryId: string;
  storeId?: string;
  purchaseDate: IsoDate;
  purchasePrice?: Money;
  imageUri?: string;
  notes?: string;
  createdAt: IsoDate;
  updatedAt?: IsoDate;
}

// Raíz de agregado: sus garantías, recordatorios, reclamos y adjuntos no existen sin él.
export class Product {
  readonly id: string;
  readonly name: string;
  readonly brand?: string;
  readonly model?: string;
  readonly serialNumber?: string;
  readonly categoryId: string;
  readonly storeId?: string;
  readonly purchaseDate: IsoDate;
  readonly purchasePrice?: Money;
  readonly imageUri?: string;
  readonly notes?: string;
  readonly createdAt: IsoDate;
  readonly updatedAt: IsoDate;

  private constructor(product: CreateProductData & { updatedAt: IsoDate }) {
    this.id = product.id;
    this.name = product.name;
    this.brand = product.brand;
    this.model = product.model;
    this.serialNumber = product.serialNumber;
    this.categoryId = product.categoryId;
    this.storeId = product.storeId;
    this.purchaseDate = product.purchaseDate;
    this.purchasePrice = product.purchasePrice;
    this.imageUri = product.imageUri;
    this.notes = product.notes;
    this.createdAt = product.createdAt;
    this.updatedAt = product.updatedAt;

    Object.freeze(this);
  }

  static create(input: CreateProductData): Product {
    const cleanName = input.name.trim();
    const cleanStoreId = normalizedOptionalText(input.storeId);
    const purchasePrice = input.purchasePrice && createMoney(input.purchasePrice);

    if (!cleanName) throw new ValidationError('El nombre del producto es obligatorio');

    if (purchasePrice && purchasePrice.amountCents < 0)
      throw new ValidationError('El precio de compra no puede ser negativo');

    return new Product({
      id: parseEntityId(input.id),
      name: cleanName,
      brand: normalizedOptionalText(input.brand),
      model: normalizedOptionalText(input.model),
      serialNumber: normalizedOptionalText(input.serialNumber),
      categoryId: parseEntityId(input.categoryId, 'categoryId'),
      storeId: cleanStoreId && parseEntityId(cleanStoreId, 'storeId'),
      purchaseDate: parseIsoDate(input.purchaseDate, 'purchaseDate'),
      purchasePrice,
      imageUri: normalizedOptionalText(input.imageUri),
      notes: normalizedOptionalText(input.notes),
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
      updatedAt: parseIsoDate(input.updatedAt ?? input.createdAt, 'updatedAt'),
    });
  }
}
