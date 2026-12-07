// Entrega al usuario un archivo creado por la app.
export interface FileSharer {
  sharePdf(fileName: string, html: string): Promise<void>;
  shareJson(fileName: string, content: string): Promise<void>;
}
