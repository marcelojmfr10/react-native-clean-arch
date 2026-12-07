import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import type { FileSharer } from '@/shared/domain/services/file.sharer';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface ShareClaimDocumentUseCaseDependencies {
  attachmentRepository: AttachmentRepository;
  fileStorage: FileStorage;
  fileSharer: FileSharer;
}

export interface ShareClaimDocumentInput {
  productId: string;
  fileName: string;
  // Escribe el documento en HTML. Recibe la foto del recibo como data URL, si la hay.
  render: (receiptDataUrl: string | undefined) => string;
}

// Comparte en PDF el documento para reclamar una garantía, con la foto del recibo incluida.
export class ShareClaimDocumentUseCase {
  private readonly attachmentRepository: AttachmentRepository;
  private readonly fileStorage: FileStorage;
  private readonly fileSharer: FileSharer;

  constructor({
    attachmentRepository,
    fileStorage,
    fileSharer,
  }: ShareClaimDocumentUseCaseDependencies) {
    this.attachmentRepository = attachmentRepository;
    this.fileStorage = fileStorage;
    this.fileSharer = fileSharer;
  }

  async execute({ productId, fileName, render }: ShareClaimDocumentInput): Promise<void> {
    const attachments = await this.attachmentRepository.findByOwner(
      'product',
      normalizedId(productId),
    );
    const receipt = attachments.find(({ kind }) => kind === 'receipt');
    const receiptDataUrl = receipt && (await this.fileStorage.readAsDataUrl(receipt.fileUri));

    await this.fileSharer.sharePdf(fileName, render(receiptDataUrl));
  }
}
