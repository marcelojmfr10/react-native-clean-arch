import type { Attachment, AttachmentOwner } from '@/attachments/domain/entities/attachment.entity';
import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export class FindAttachmentsByOwnerUseCase {
  private readonly repository: AttachmentRepository;

  constructor(repository: AttachmentRepository) {
    this.repository = repository;
  }

  async execute(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]> {
    return this.repository.findByOwner(ownerType, normalizedId(ownerId));
  }
}
