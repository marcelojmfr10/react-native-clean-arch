import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import { parseIsoDate, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';
import { normalizedOptionalText } from '@/shared/domain/value-objects/optional-text.value-object';

export interface CreateStoreData {
  id: string;
  name: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  createdAt: IsoDate;
}

export class Store {
  readonly id: string;
  readonly name: string;
  readonly website?: string;
  readonly phone?: string;
  readonly email?: string;
  readonly address?: string;
  readonly createdAt: IsoDate;

  private constructor(store: CreateStoreData) {
    this.id = store.id;
    this.name = store.name;
    this.website = store.website;
    this.phone = store.phone;
    this.email = store.email;
    this.address = store.address;
    this.createdAt = store.createdAt;

    Object.freeze(this);
  }

  static create(input: CreateStoreData): Store {
    const cleanName = input.name.trim();

    if (!cleanName) throw new ValidationError('El nombre de la tienda es obligatorio');

    return new Store({
      id: parseEntityId(input.id),
      name: cleanName,
      website: normalizedOptionalText(input.website),
      phone: normalizedOptionalText(input.phone),
      email: normalizedOptionalText(input.email),
      address: normalizedOptionalText(input.address),
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
    });
  }
}
