import { describe, expect, test } from 'vitest';

import { Attachment } from '@/attachments/domain/entities/attachment.entity';
import {
  toAttachment,
  toAttachmentRow,
  type AttachmentRow,
} from '@/attachments/infrastructure/mappers/attachment.mapper';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

import {
  ATTACHMENT_ID,
  PRODUCT_ID,
  createAttachment,
} from '../../../shared/infrastructure/sqlite/test-entities';

const row: AttachmentRow = {
  id: ATTACHMENT_ID,
  owner_type: 'product',
  owner_id: PRODUCT_ID,
  kind: 'receipt',
  file_uri: 'file:///docs/ticket.pdf',
  file_name: 'ticket.pdf',
  mime_type: 'application/pdf',
  size_bytes: 2048,
  created_at: '2026-01-15',
};

describe('Attachment Mapper', () => {
  test('convierte la fila en la entidad', () => {
    const attachment = toAttachment(row);

    expect(attachment).toBeInstanceOf(Attachment);
    expect(attachment).toEqual(createAttachment());
  });

  test('convierte la entidad en la fila', () => {
    expect(toAttachmentRow(createAttachment())).toEqual(row);
  });

  test('rechaza una fila que no cumple las reglas de la entidad', () => {
    expect(() => toAttachment({ ...row, size_bytes: -1 })).toThrow(
      new ValidationError('El tamaño del archivo debe ser un número entero de bytes'),
    );
  });
});
