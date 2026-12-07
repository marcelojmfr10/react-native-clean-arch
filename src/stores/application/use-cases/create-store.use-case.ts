import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import { Store, type CreateStoreData } from '@/stores/domain/entities/store.entity';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface CreateStoreUseCaseDependencies {
  repository: StoreRepository;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class CreateStoreUseCase {
  private readonly repository: StoreRepository;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({ repository, idGenerator, dateProvider }: CreateStoreUseCaseDependencies) {
    this.repository = repository;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(input: Omit<CreateStoreData, 'id' | 'createdAt'>): Promise<Store> {
    const store = Store.create({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: this.dateProvider.today(),
    });

    await this.repository.save(store);

    return store;
  }
}
