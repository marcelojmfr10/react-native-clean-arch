import {
  DeleteProductUseCase,
  type DeleteProductUseCaseDependencies,
} from '@/products/application/use-cases/delete-product.use-case';

export function createProductsModule(dependencies: DeleteProductUseCaseDependencies) {
  // casos de uso
  return { deleteProductUseCase: new DeleteProductUseCase(dependencies) };
}
