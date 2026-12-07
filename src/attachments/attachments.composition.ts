import {
  AttachReceiptUseCase,
  type AttachReceiptUseCaseDependencies,
} from '@/attachments/application/use-cases/attach-receipt.use-case';
import { FindReceiptUseCase } from '@/attachments/application/use-cases/find-receipt.use-case';

export function createAttachmentsModule(dependencies: AttachReceiptUseCaseDependencies) {
  // casos de uso
  return {
    attachReceiptUseCase: new AttachReceiptUseCase(dependencies),
    findReceiptUseCase: new FindReceiptUseCase(dependencies),
  };
}
