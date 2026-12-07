import { describe, expect, test } from 'vitest';

import {
  Attachment,
  type AttachmentKind,
  type AttachmentOwner,
  type CreateAttachmentData,
} from '@/attachments/domain/entities/attachment.entity';
import { ValidationError } from '@/shared/domain/errors/domain.errors';

const ID = '3f2b8c1e-4a6d-4e2f-9b7a-1c2d3e4f5a6b';
const OWNER_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const MAX_SIZE_BYTES = 10_485_760;

const validData: CreateAttachmentData = {
  id: ID,
  ownerType: 'product',
  ownerId: OWNER_ID,
  kind: 'receipt',
  fileUri: 'file:///documents/recibo.pdf',
  fileName: 'recibo.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 2048,
  createdAt: '2026-01-15',
};

describe('Attachment Entity', () => {
  test('crea un adjunto con los datos recibidos', () => {
    const attachment = Attachment.create(validData);

    expect(attachment).toBeInstanceOf(Attachment);
    expect({ ...attachment }).toEqual(validData);
  });

  test('normaliza los ids, los textos y el tipo MIME', () => {
    const attachment = Attachment.create({
      ...validData,
      id: ` ${ID.toUpperCase()} `,
      ownerId: ` ${OWNER_ID.toUpperCase()} `,
      fileUri: '  file:///documents/Recibo.pdf  ',
      fileName: '  Recibo.pdf  ',
      mimeType: '  Application/PDF  ',
    });

    expect(attachment.id).toBe(ID);
    expect(attachment.ownerId).toBe(OWNER_ID);
    expect(attachment.fileUri).toBe('file:///documents/Recibo.pdf');
    expect(attachment.fileName).toBe('Recibo.pdf');
    expect(attachment.mimeType).toBe('application/pdf');
  });

  test.each<AttachmentOwner>(['product', 'warranty', 'claim'])(
    'acepta el ownerType %j',
    (ownerType) => {
      expect(Attachment.create({ ...validData, ownerType }).ownerType).toBe(ownerType);
    },
  );

  test('rechaza un ownerType desconocido', () => {
    expect(() =>
      Attachment.create({ ...validData, ownerType: 'store' as AttachmentOwner }),
    ).toThrow(new ValidationError('El ownerType store no es válido'));
  });

  test.each<AttachmentKind>(['receipt', 'invoice', 'warranty_card', 'manual', 'photo', 'other'])(
    'acepta el tipo de adjunto %j',
    (kind) => {
      expect(Attachment.create({ ...validData, kind }).kind).toBe(kind);
    },
  );

  test('rechaza un tipo de adjunto desconocido', () => {
    expect(() => Attachment.create({ ...validData, kind: 'video' as AttachmentKind })).toThrow(
      new ValidationError('El tipo de adjunto video no es válido'),
    );
  });

  test.each(['', '   '])('rechaza la ubicación vacía %j', (fileUri) => {
    expect(() => Attachment.create({ ...validData, fileUri })).toThrow(
      new ValidationError('La ubicación del archivo es obligatoria'),
    );
  });

  test.each(['', '   '])('rechaza el nombre de archivo vacío %j', (fileName) => {
    expect(() => Attachment.create({ ...validData, fileName })).toThrow(
      new ValidationError('El nombre del archivo es obligatorio'),
    );
  });

  test.each(['image/jpeg', 'image/png', 'image/svg+xml', 'application/pdf'])(
    'acepta el tipo MIME %j',
    (mimeType) => {
      expect(Attachment.create({ ...validData, mimeType }).mimeType).toBe(mimeType);
    },
  );

  test.each(['', 'image/', 'video/mp4', 'text/plain', 'application/json', 'application/pdf-x'])(
    'rechaza el tipo MIME %j',
    (mimeType) => {
      expect(() => Attachment.create({ ...validData, mimeType })).toThrow(
        new ValidationError('El archivo debe ser una imagen o un PDF'),
      );
    },
  );

  test.each([0, 1, MAX_SIZE_BYTES])('acepta un tamaño de %d bytes', (sizeBytes) => {
    expect(Attachment.create({ ...validData, sizeBytes }).sizeBytes).toBe(sizeBytes);
  });

  test.each([-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rechaza un tamaño de %d bytes',
    (sizeBytes) => {
      expect(() => Attachment.create({ ...validData, sizeBytes })).toThrow(
        new ValidationError('El tamaño del archivo debe ser un número entero de bytes'),
      );
    },
  );

  test('rechaza un archivo que supera los 10 MB por un byte', () => {
    expect(() => Attachment.create({ ...validData, sizeBytes: MAX_SIZE_BYTES + 1 })).toThrow(
      new ValidationError('El archivo no puede superar los 10 MB'),
    );
  });

  test.each(['id', 'ownerId'] as const)('rechaza un %s que no es UUID', (field) => {
    expect(() => Attachment.create({ ...validData, [field]: 'abc' })).toThrow(
      new ValidationError(`El ${field} debe ser un UUID válido`),
    );
  });

  test('rechaza una fecha de creación inválida', () => {
    expect(() => Attachment.create({ ...validData, createdAt: '15/01/2026' })).toThrow(
      new ValidationError('El campo createdAt debe ser una fecha válida con formato YYYY-MM-DD'),
    );
  });

  test('impide modificar sus datos en ejecución', () => {
    const attachment = Attachment.create(validData);

    expect(Reflect.set(attachment, 'fileName', 'otro.pdf')).toBe(false);
    expect(attachment.fileName).toBe('recibo.pdf');
  });
});
