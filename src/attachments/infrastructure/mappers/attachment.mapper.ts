import {
  Attachment,
  type AttachmentKind,
  type AttachmentOwner,
} from '@/attachments/domain/entities/attachment.entity';

// Fila de la tabla attachments. Es un type y no una interface para poder pasarla a upsertRow.
export type AttachmentRow = {
  id: string;
  owner_type: AttachmentOwner;
  owner_id: string;
  kind: AttachmentKind;
  file_uri: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export function toAttachment(row: AttachmentRow): Attachment {
  return Attachment.create({
    id: row.id,
    ownerType: row.owner_type,
    ownerId: row.owner_id,
    kind: row.kind,
    fileUri: row.file_uri,
    fileName: row.file_name,
    mimeType: row.mime_type,
    sizeBytes: row.size_bytes,
    createdAt: row.created_at,
  });
}

export function toAttachmentRow(attachment: Attachment): AttachmentRow {
  return {
    id: attachment.id,
    owner_type: attachment.ownerType,
    owner_id: attachment.ownerId,
    kind: attachment.kind,
    file_uri: attachment.fileUri,
    file_name: attachment.fileName,
    mime_type: attachment.mimeType,
    size_bytes: attachment.sizeBytes,
    created_at: attachment.createdAt,
  };
}
