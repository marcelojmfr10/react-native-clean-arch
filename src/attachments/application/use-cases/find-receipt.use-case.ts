import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindReceiptUseCaseDependencies {
  repository: AttachmentRepository;
  fileStorage: FileStorage;
}

export interface Receipt {
  fileName: string;
  // Lista para mostrarse en pantalla.
  uri: string;
}

export class FindReceiptUseCase {
  private readonly repository: AttachmentRepository;
  private readonly fileStorage: FileStorage;

  constructor({ repository, fileStorage }: FindReceiptUseCaseDependencies) {
    this.repository = repository;
    this.fileStorage = fileStorage;
  }

  async execute(productId: string): Promise<Receipt | undefined> {
    const attachments = await this.repository.findByOwner('product', normalizedId(productId));
    const receipt = attachments.find(({ kind }) => kind === 'receipt');

    return receipt && {
      fileName: receipt.fileName,
      uri: this.fileStorage.resolve(receipt.fileUri),
    };
  }
}
