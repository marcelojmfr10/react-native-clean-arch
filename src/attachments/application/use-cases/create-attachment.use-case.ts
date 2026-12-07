import {
  Attachment,
  type CreateAttachmentData,
} from '@/attachments/domain/entities/attachment.entity';
import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import type { ClaimRepository } from '@/claims/domain/repositories/claim.repository';
import type { ProductRepository } from '@/products/domain/repositories/product.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import type { DateProvider } from '@/shared/domain/services/date.provider';
import type { IdGenerator } from '@/shared/domain/services/id.generator';
import type { WarrantyRepository } from '@/warranties/domain/repositories/warranty.repository';

// Repositorio donde buscar al dueño, según ownerType.
export interface AttachmentOwnerRepositories {
  product: ProductRepository;
  warranty: WarrantyRepository;
  claim: ClaimRepository;
}

export interface CreateAttachmentUseCaseDependencies {
  repository: AttachmentRepository;
  ownerRepositories: AttachmentOwnerRepositories;
  idGenerator: IdGenerator;
  dateProvider: DateProvider;
}

export class CreateAttachmentUseCase {
  private readonly repository: AttachmentRepository;
  private readonly ownerRepositories: AttachmentOwnerRepositories;
  private readonly idGenerator: IdGenerator;
  private readonly dateProvider: DateProvider;

  constructor({
    repository,
    ownerRepositories,
    idGenerator,
    dateProvider,
  }: CreateAttachmentUseCaseDependencies) {
    this.repository = repository;
    this.ownerRepositories = ownerRepositories;
    this.idGenerator = idGenerator;
    this.dateProvider = dateProvider;
  }

  async execute(input: Omit<CreateAttachmentData, 'id' | 'createdAt'>): Promise<Attachment> {
    const attachment = Attachment.create({
      ...input,
      id: this.idGenerator.generate(),
      createdAt: this.dateProvider.today(),
    });

    if (!(await this.ownerRepositories[attachment.ownerType].findById(attachment.ownerId)))
      throw new NotFoundError('El dueño del adjunto no existe');

    await this.repository.save(attachment);

    return attachment;
  }
}
