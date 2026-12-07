import { ValidationError } from '@/shared/domain/errors/domain.errors';
import { parseEntityId } from '@/shared/domain/value-objects/entity-id.value-object';
import { parseIsoDate, type IsoDate } from '@/shared/domain/value-objects/iso-date.value-object';

const attachmentOwners = ['product', 'warranty', 'claim'] as const;
export type AttachmentOwner = (typeof attachmentOwners)[number];

const attachmentKinds = [
  'receipt',
  'invoice',
  'warranty_card',
  'manual',
  'photo',
  'other',
] as const;
export type AttachmentKind = (typeof attachmentKinds)[number];

const maxSizeBytes = 10 * 1024 * 1024;
const allowedMimeTypePattern = /^(?:image\/[a-z0-9.+-]+|application\/pdf)$/;

export interface CreateAttachmentData {
  id: string;
  ownerType: AttachmentOwner;
  ownerId: string;
  kind: AttachmentKind;
  fileUri: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: IsoDate;
}

export class Attachment {
  readonly id: string;
  readonly ownerType: AttachmentOwner;
  // Id del producto, garantía o reclamo, según ownerType.
  readonly ownerId: string;
  readonly kind: AttachmentKind;
  readonly fileUri: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly createdAt: IsoDate;

  private constructor(attachment: CreateAttachmentData) {
    this.id = attachment.id;
    this.ownerType = attachment.ownerType;
    this.ownerId = attachment.ownerId;
    this.kind = attachment.kind;
    this.fileUri = attachment.fileUri;
    this.fileName = attachment.fileName;
    this.mimeType = attachment.mimeType;
    this.sizeBytes = attachment.sizeBytes;
    this.createdAt = attachment.createdAt;

    Object.freeze(this);
  }

  static create(input: CreateAttachmentData): Attachment {
    const { ownerType, kind, sizeBytes } = input;
    const cleanFileUri = input.fileUri.trim();
    const cleanFileName = input.fileName.trim();
    const cleanMimeType = input.mimeType.trim().toLowerCase();

    if (!attachmentOwners.includes(ownerType))
      throw new ValidationError(`El ownerType ${ownerType} no es válido`);

    if (!attachmentKinds.includes(kind))
      throw new ValidationError(`El tipo de adjunto ${kind} no es válido`);

    if (!cleanFileUri) throw new ValidationError('La ubicación del archivo es obligatoria');

    if (!cleanFileName) throw new ValidationError('El nombre del archivo es obligatorio');

    if (!allowedMimeTypePattern.test(cleanMimeType))
      throw new ValidationError('El archivo debe ser una imagen o un PDF');

    if (!Number.isInteger(sizeBytes) || sizeBytes < 0)
      throw new ValidationError('El tamaño del archivo debe ser un número entero de bytes');

    if (sizeBytes > maxSizeBytes) throw new ValidationError('El archivo no puede superar los 10 MB');

    return new Attachment({
      id: parseEntityId(input.id),
      ownerType,
      ownerId: parseEntityId(input.ownerId, 'ownerId'),
      kind,
      fileUri: cleanFileUri,
      fileName: cleanFileName,
      mimeType: cleanMimeType,
      sizeBytes,
      createdAt: parseIsoDate(input.createdAt, 'createdAt'),
    });
  }
}
