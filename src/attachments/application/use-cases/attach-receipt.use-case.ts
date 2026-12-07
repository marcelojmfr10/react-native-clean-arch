import { Attachment } from '@/attachments/domain/entities/attachment.entity';
import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { FileStorage } from '@/attachments/domain/services/file.storage';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface AttachReceiptUseCaseDependencies {
  repository: AttachmentRepository;
  productRepository: ProductRepository;
  fileStorage: FileStorage;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class AttachReceiptUseCase {
  private readonly repository: AttachmentRepository;
  private readonly productRepository: ProductRepository;
  private readonly fileStorage: FileStorage;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    productRepository,
    fileStorage,
    idGenerator,
    dateProvider,
  }: AttachReceiptUseCaseDependencies) {
    this.repository = repository;
    this.productRepository = productRepository;
    this.fileStorage = fileStorage;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(input: { productId: string; photoUri: string }): Promise<Attachment> {
    const product = await this.productRepository.findById(normalizedId(input.productId));

    if (!product) throw new NotFoundError('Producto no encontrado');

    const id = this.idGenerator.generate();
    const fileName = `recibo-${id.slice(0, 8)}.jpg`;
    const file = await this.fileStorage.save(input.photoUri, fileName);

    try {
      const attachment = Attachment.create({
        id,
        ownerType: 'product',
        ownerId: product.id,
        kind: 'receipt',
        fileUri: file.uri,
        fileName,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
        createdAt: this.dateProvider.today(),
      });

      await this.repository.save(attachment);

      return attachment;
    } catch (error) {
      // Sin el adjunto, nadie podría encontrar el archivo para eliminarlo.
      await this.fileStorage.delete(file.uri);
      throw error;
    }
  }
}
