import {
  parseBackup,
  type PurchaseRecord,
} from '@/purchases/domain/value-objects/purchase-backup.value-object';
import type { FilePicker } from '@/shared/domain/services/file.picker';

export interface PickBackupUseCaseDependencies {
  filePicker: FilePicker;
}

export class PickBackupUseCase {
  private readonly filePicker: FilePicker;

  constructor({ filePicker }: PickBackupUseCaseDependencies) {
    this.filePicker = filePicker;
  }

  // Devuelve undefined si el usuario no elige ningún archivo.
  async execute(): Promise<PurchaseRecord[] | undefined> {
    const content = await this.filePicker.pickJson();

    return content === undefined ? undefined : parseBackup(content);
  }
}
