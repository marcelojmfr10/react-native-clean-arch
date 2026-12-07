import type { FileStorage, StoredFile } from '@/attachments/domain/services/file.storage';

// En web no hay carpeta de la app: la propia uri lleva el contenido del archivo.
export class ExpoFileStorage implements FileStorage {
  async save(sourceUri: string): Promise<StoredFile> {
    const blob = await (await fetch(sourceUri)).blob();
    const uri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });

    return { uri, mimeType: blob.type, sizeBytes: blob.size };
  }

  resolve(uri: string): string {
    return uri;
  }

  async readAsDataUrl(uri: string): Promise<string> {
    return uri;
  }

  async delete(): Promise<void> {}
}
