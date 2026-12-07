import type { FileSharer } from '@/shared/domain/services/file.sharer';

// En web, el PDF se guarda desde el diálogo de impresión y el JSON se descarga.
export class ExpoFileSharer implements FileSharer {
  async sharePdf(fileName: string, html: string): Promise<void> {
    const frame = document.createElement('iframe');
    frame.style.display = 'none';
    frame.title = fileName;
    frame.srcdoc = html;

    await new Promise((resolve) => {
      frame.onload = resolve;
      document.body.append(frame);
    });

    frame.contentWindow?.addEventListener('afterprint', () => frame.remove());
    frame.contentWindow?.print();
  }

  async shareJson(fileName: string, content: string): Promise<void> {
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }
}
