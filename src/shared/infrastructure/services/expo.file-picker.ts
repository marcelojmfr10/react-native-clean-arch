import { getDocumentAsync } from 'expo-document-picker';

import type { FilePicker } from '@/shared/domain/services/file.picker';

export class ExpoFilePicker implements FilePicker {
  async pickJson(): Promise<string | undefined> {
    const { assets } = await getDocumentAsync({ type: 'application/json' });
    const asset = assets?.[0];

    if (!asset) return undefined;

    // En web llega el propio archivo; en el dispositivo, la ruta de una copia en la caché.
    if (asset.file) return asset.file.text();

    const { File } = await import('expo-file-system');
    return new File(asset.uri).text();
  }
}
