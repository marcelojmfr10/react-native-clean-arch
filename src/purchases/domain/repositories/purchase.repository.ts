import type { Purchase } from '@/purchases/domain/entities/purchase.entity';

export interface PurchaseRepository {
  // La compra se identifica con el id de su producto.
  findByProductId(productId: string): Promise<Purchase | undefined>;
  // No incluye los productos sin garantía ni las garantías archivadas.
  findAll(): Promise<Purchase[]>;
  // Guarda la compra completa, con su tienda, o nada si algo falla.
  save(purchase: Purchase): Promise<void>;
  // Deja solo estas compras, o las que había si algo falla. Un producto que ya existía conserva sus
  // adjuntos, pero no sus garantías anteriores.
  replaceAll(purchases: readonly Purchase[]): Promise<void>;
}
