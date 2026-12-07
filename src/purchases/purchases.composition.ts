import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import type { CategoryRepository } from '@/categories/domain/repositories/category.repository';
import { CreateBackupUseCase } from '@/purchases/application/use-cases/create-backup.use-case';
import { ExtendPurchaseUseCase } from '@/purchases/application/use-cases/extend-purchase.use-case';
import { FindAllPurchasesUseCase } from '@/purchases/application/use-cases/find-all-purchases.use-case';
import { PickBackupUseCase } from '@/purchases/application/use-cases/pick-backup.use-case';
import { RegisterPurchaseUseCase } from '@/purchases/application/use-cases/register-purchase.use-case';
import { RestorePurchasesUseCase } from '@/purchases/application/use-cases/restore-purchases.use-case';
import { ShareClaimDocumentUseCase } from '@/purchases/application/use-cases/share-claim-document.use-case';
import {
  SqlitePurchaseRepository,
  type SqlitePurchaseRepositoryDependencies,
} from '@/purchases/infrastructure/repositories/sqlite.purchase-repository';
import type { ScheduleRemindersDependencies } from '@/reminders/application/services/schedule-reminders';
import type { SettingsRepository } from '@/settings/domain/repositories/settings.repository';
import type { FilePicker } from '@/shared/domain/services/file.picker';
import type { FileSharer } from '@/shared/domain/services/file.sharer';
import type { StoreRepository } from '@/stores/domain/repositories/store.repository';

export interface PurchasesModuleDependencies
  extends SqlitePurchaseRepositoryDependencies, ScheduleRemindersDependencies {
  categoryRepository: CategoryRepository;
  storeRepository: StoreRepository;
  settingsRepository: SettingsRepository;
  attachmentRepository: AttachmentRepository;
  fileStorage: FileStorage;
  fileSharer: FileSharer;
  filePicker: FilePicker;
}

export function createPurchasesModule(dependencies: PurchasesModuleDependencies) {
  // repositorios
  const repository = new SqlitePurchaseRepository(dependencies);

  // casos de uso
  return {
    findAllPurchasesUseCase: new FindAllPurchasesUseCase({ repository }),
    registerPurchaseUseCase: new RegisterPurchaseUseCase({ ...dependencies, repository }),
    extendPurchaseUseCase: new ExtendPurchaseUseCase({ ...dependencies, repository }),
    createBackupUseCase: new CreateBackupUseCase({ ...dependencies, repository }),
    pickBackupUseCase: new PickBackupUseCase(dependencies),
    restorePurchasesUseCase: new RestorePurchasesUseCase({ ...dependencies, repository }),
    shareClaimDocumentUseCase: new ShareClaimDocumentUseCase(dependencies),
  };
}
