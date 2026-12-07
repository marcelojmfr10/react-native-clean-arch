import { File, Paths } from 'expo-file-system';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';

import type { FileSharer } from '@/shared/domain/services/file.sharer';

export class ExpoFileSharer implements FileSharer {
  async sharePdf(fileName: string, html: string): Promise<void> {
    const { uri } = await printToFileAsync({ html });
    const file = new File(Paths.cache, fileName);

    // expo-print usa un nombre aleatorio; se cambia por el que verá quien reciba el documento.
    await new File(uri).move(file, { overwrite: true });
    await shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
  }

  async shareJson(fileName: string, content: string): Promise<void> {
    const file = new File(Paths.cache, fileName);

    file.create({ overwrite: true });
    await file.write(content);
    await shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json' });
  }
}
