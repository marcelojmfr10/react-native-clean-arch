import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import { Store, type CreateStoreData } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface UpdateStoreUseCaseDependencies {
  repository: StoreRepository;
}

export class UpdateStoreUseCase {
  private readonly repository: StoreRepository;

  constructor({ repository }: UpdateStoreUseCaseDependencies) {
    this.repository = repository;
  }

  // Reemplaza todos los datos editables: un opcional que no llega queda sin valor.
  async execute(input: Omit<CreateStoreData, 'createdAt'>): Promise<Store> {
    const current = await this.repository.findById(normalizedId(input.id));

    if (!current) throw new NotFoundError('Tienda no encontrada');

    const store = Store.create({
      ...input,
      createdAt: current.createdAt,
    });

    await this.repository.save(store);

    return store;
  }
}
