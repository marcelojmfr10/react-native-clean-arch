import type { Settings } from '@/settings/domain/entities/settings.entity';

// La configuración es única: no se busca por id ni se elimina.
export interface SettingsRepository {
  // Devuelve undefined si todavía no se ha guardado ninguna configuración.
  find(): Promise<Settings | undefined>;
  save(settings: Settings): Promise<void>;
}
