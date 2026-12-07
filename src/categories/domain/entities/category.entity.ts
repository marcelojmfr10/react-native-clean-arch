import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseDurationMonths } from '@/shared/domain/value-objects/duration-months.value-object';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import { parseIsoDate, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

const hexColorPattern = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

export interface CreateCategoryData {
  id: string;
  name: string;
  icon: string;
  color: string;
  defaultWarrantyMonths: number;
  isSystem?: boolean;
  createdAt: IsoDate;
}

export class Category {
  readonly id: string;
  readonly name: string;
  // Nombre de un SF Symbol.
  readonly icon: string;
  readonly color: string;
  // Duración sugerida al registrar la garantía de un producto de esta categoría.
  readonly defaultWarrantyMonths: number;
  // Indica que la categoría viene de la semilla inicial.
  readonly isSystem: boolean;
  readonly createdAt: IsoDate;

  private constructor(category: Required<CreateCategoryData>) {
    this.id = category.id;
    this.name = category.name;
    this.icon = category.icon;
    this.color = category.color;
    this.defaultWarrantyMonths = category.defaultWarrantyMonths;
    this.isSystem = category.isSystem;
    this.createdAt = category.createdAt;

    Object.freeze(this);
  }

  static create(input: CreateCategoryData): Category {
    const cleanName = input.name.trim();
    const cleanIcon = input.icon.trim();
    const cleanColor = input.color.trim();

    if (!cleanName) throw new ValidationError('El nombre de la categoría es obligatorio');

    if (!cleanIcon) throw new ValidationError('El icono de la categoría es obligatorio');

    if (!hexColorPattern.test(cleanColor))
      throw new ValidationError('El color debe ser hexadecimal, por ejemplo #1A2B3C');

    return new Category({
      id: parseEntityId(input.id),
      name: cleanName,
      icon: cleanIcon,
      color: cleanColor,
      defaultWarrantyMonths: parseDurationMonths(
        input.defaultWarrantyMonths,
        'defaultWarrantyMonths',
      ),
      isSystem: input.isSystem ?? false,
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
    });
  }
}
