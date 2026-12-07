# Use Cases

Cada archivo representa una acción concreta sobre los recordatorios: sincronizarlos con las garantías y la configuración, cancelarlos y consultarlos. Aquí solo se reúnen los pasos de cada acción; las reglas viven en la entidad.

`SyncRemindersUseCase` debe ejecutarse al abrir la app y después de crear, editar, archivar o restaurar una garantía, o de actualizar la configuración. Se puede repetir sin duplicar recordatorios, pero no ejecutar dos veces a la vez. Al eliminar un producto o una garantía no hace falta: esos casos de uso ya cancelan sus notificaciones.
