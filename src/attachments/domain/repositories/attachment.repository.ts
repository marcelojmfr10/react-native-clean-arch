import type { Attachment, AttachmentOwner } from '@/attachments/domain/entities/attachment.entity';

export interface AttachmentRepository {
  findById(id: string): Promise<Attachment | undefined>;
  findByOwner(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]>;
  // Crea el adjunto o, si el id ya existe, lo reemplaza.
  save(attachment: Attachment): Promise<void>;
  delete(id: string): Promise<void>;
}
