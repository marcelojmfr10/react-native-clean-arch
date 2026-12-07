import { Directory, File, Paths } from 'expo-file-system';

import type { FileStorage, StoredFile } from '@/attachments/domain/services/file.storage';

const directoryName = 'attachments';

// Guarda rutas relativas: en iOS la carpeta de la app cambia de ubicación con cada actualización.
export class ExpoFileStorage implements FileStorage {
  async save(sourceUri: string, fileName: string): Promise<StoredFile> {
    new Directory(Paths.document, directoryName).create({ intermediates: true, idempotent: true });

    const uri = `${directoryName}/${fileName}`;
    const file = this.toFile(uri);

    await new File(sourceUri).copy(file);

    return { uri, mimeType: 'image/jpeg', sizeBytes: file.size };
  }

  resolve(uri: string): string {
    return this.toFile(uri).uri;
  }

  async readAsDataUrl(uri: string): Promise<string> {
    return `data:image/jpeg;base64,${await this.toFile(uri).base64()}`;
  }

  async delete(uri: string): Promise<void> {
    const file = this.toFile(uri);

    if (file.exists) file.delete();
  }

  private toFile(uri: string): File {
    return new File(Paths.document, uri);
  }
}
