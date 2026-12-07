import {
  CreateSystemCategoriesUseCase,
  type CreateSystemCategoriesUseCaseDependencies,
} from '@/categories/application/use-cases/create-system-categories.use-case';
import { FindAllCategoriesUseCase } from '@/categories/application/use-cases/find-all-categories.use-case';

export function createCategoriesModule(dependencies: CreateSystemCategoriesUseCaseDependencies) {
  // casos de uso
  return {
    createSystemCategoriesUseCase: new CreateSystemCategoriesUseCase(dependencies),
    findAllCategoriesUseCase: new FindAllCategoriesUseCase(dependencies),
  };
}
