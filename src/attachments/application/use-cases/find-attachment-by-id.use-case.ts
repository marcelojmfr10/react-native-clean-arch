import type { Attachment } from '@/attachments/domain/entities/attachment.entity';
import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface FindAttachmentByIdUseCaseDependencies {
  repository: AttachmentRepository;
}

export class FindAttachmentByIdUseCase {
  private readonly repository: AttachmentRepository;

  constructor({ repository }: FindAttachmentByIdUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(id: string): Promise<Attachment> {
    const attachment = await this.repository.findById(normalizedId(id));

    if (!attachment) throw new NotFoundError('Adjunto no encontrado');

    return attachment;
  }
}
