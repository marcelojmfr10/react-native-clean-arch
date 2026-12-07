import type { AttachmentRepository } from '@/attachments/domain/repositories/attachment.repository';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { normalizedId } from '@/shared/domain/value-objects/entity-id.value-object';

export interface DeleteAttachmentUseCaseDependencies {
  repository: AttachmentRepository;
}

export class DeleteAttachmentUseCase {
  private readonly repository: AttachmentRepository;

  constructor({ repository }: DeleteAttachmentUseCaseDependencies) {
    this.repository = repository;
  }

  async execute(id: string): Promise<void> {
    const attachment = await this.repository.findById(normalizedId(id));

    if (!attachment) throw new NotFoundError('Adjunto no encontrado');

    await this.repository.delete(attachment.id);
  }
}
