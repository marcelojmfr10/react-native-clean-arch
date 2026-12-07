export interface StoredFile {
  uri: string;
  mimeType: string;
  sizeBytes: number;
}

// Guarda los archivos de los adjuntos en el dispositivo.
export interface FileStorage {
  // Copia el archivo a la app. La uri devuelta es la que se guarda en Attachment.fileUri.
  save(sourceUri: string, fileName: string): Promise<StoredFile>;
  // Convierte una uri guardada en otra que se pueda mostrar en pantalla.
  resolve(uri: string): string;
  readAsDataUrl(uri: string): Promise<string>;
  // Ignora un archivo que ya no existe.
  delete(uri: string): Promise<void>;
}
