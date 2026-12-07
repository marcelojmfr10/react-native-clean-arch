import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';
import type { Store } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface FindStoreByIdUseCaseDependencies {
  repository: StoreRepository;
}

export class FindStoreByIdUseCase {
  private readonly repository: StoreRepository;

  constructor({ repository }: FindStoreByIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Store> {
    const store = await this.repository.findById(normalizedId(id));

    if (!store) throw new NotFoundError('Tienda no encontrada');

    return store;
  }
}
