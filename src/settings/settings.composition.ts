import {
  FindSettingsUseCase,
  type FindSettingsUseCaseDependencies,
} from '@/settings/application/use-cases/find-settings.use-case';
import { UpdateSettingsUseCase } from '@/settings/application/use-cases/update-settings.use-case';

export function createSettingsModule(dependencies: FindSettingsUseCaseDependencies) {
  // casos de uso
  return {
    findSettingsUseCase: new FindSettingsUseCase(dependencies),
    updateSettingsUseCase: new UpdateSettingsUseCase(dependencies),
  };
}
