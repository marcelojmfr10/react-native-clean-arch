import type { SQLiteDatabase } from 'expo-sqlite';

import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { Purchase } from '@/purchases/domain/entities/purchase.entity';
import type { PurchaseRepository } from '@/purchases/domain/repositories/purchase.repository';
import { runInTransaction } from '@/shared/infrastructure/sqlite/run-in-transaction';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

export interface SqlitePurchaseRepositoryDependencies {
  database: SQLiteDatabase;
  productRepository: ProductRepository;
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  warrantyRepository: WarrantyRepository;
}

// La compra no tiene tabla propia: se arma con las de sus partes, que deben usar esta conexión.
export class SqlitePurchaseRepository implements PurchaseRepository {
  private readonly database: SQLiteDatabase;
  private readonly productRepository: ProductRepository;
  private readonly categoryRepository: CategoryRepository;
  private readonly storeRepository: StoreRepository;
  private readonly warrantyRepository: WarrantyRepository;

  constructor({
    database,
    productRepository,
    categoryRepository,
    storeRepository,
    warrantyRepository,
  }: SqlitePurchaseRepositoryDependencies) {
    this.database = database;
    this.productRepository = productRepository;
    this.categoryRepository = categoryRepository;
    this.storeRepository = storeRepository;
    this.warrantyRepository = warrantyRepository;
  }

  async findByProductId(productId: string): Promise<Purchase | undefined> {
    return (await this.findAll()).find(({ product }) => product.id === productId);
  }

  async findAll(): Promise<Purchase[]> {
    const products = await this.productRepository.findAll();
    const categories = await this.categoryRepository.findAll();
    const stores = await this.storeRepository.findAll();
    const warranties = (await this.warrantyRepository.findAll()).filter(
      ({ isArchived }) => !isArchived,
    );

    return products.flatMap((product) => {
      const category = categories.find(({ id }) => id === product.categoryId);
      const store = stores.find(({ id }) => id === product.storeId);
      const productWarranties = warranties.filter(({ productId }) => productId === product.id);

      return category && productWarranties.length > 0
        ? Purchase.create({ product, category, store, warranties: productWarranties })
        : [];
    });
  }

  async save(purchase: Purchase): Promise<void> {
    await runInTransaction(this.database, () => this.saveParts(purchase));
  }

  async replaceAll(purchases: readonly Purchase[]): Promise<void> {
    const keptIds = new Set(purchases.map(({ product }) => product.id));

    await runInTransaction(this.database, async () => {
      for (const product of await this.productRepository.findAll())
        if (!keptIds.has(product.id)) await this.productRepository.delete(product.id);

      for (const warranty of await this.warrantyRepository.findAll())
        await this.warrantyRepository.delete(warranty.id);

      for (const purchase of purchases) await this.saveParts(purchase);
    });
  }

  private async saveParts({ product, store, warranties }: Purchase): Promise<void> {
    if (store) await this.storeRepository.save(store);

    await this.productRepository.save(product);

    for (const warranty of warranties) await this.warrantyRepository.save(warranty);
  }
}
