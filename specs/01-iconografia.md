# SPEC 01 — Iconografía de la app

> **Estado:** Aprobado
> **Depende de:** ninguna
> **Fecha:** 2026-12-07
> **Objetivo:** Dar a la app un único sistema de iconos basado en `expo-symbols`, con una barra de navegación solo de iconos y apoyo visual en acciones, estados, ajustes y formularios.

## Por qué existe esta spec

Hoy hay cinco SVG dibujados a mano, con tamaños distintos.
Otros iconos son caracteres de texto: `✕`, `+`, `−` y `●`.
Las categorías guardan el nombre de un SF Symbol que nunca se muestra.

## Alcance

**Dentro:**

- Un componente `Icon` y un catálogo tipado de iconos para iOS, Android y web.
- Barra de pestañas sin texto visible, con la misma composición actual.
- Icono de la categoría, con su color, en lugar del código de tres letras de cada compra.
- Iconos en botones y acciones, siempre junto a su texto.
- Iconos en estados, estadísticas, mensajes vacíos, errores y avisos emergentes.
- Iconos en las filas de Ajustes y en los avisos del detalle.
- Iconos en las etiquetas de los campos del formulario y en las píldoras de categoría.
- Reemplazo de los caracteres `✕`, `+`, `−` y `●` cuando hacen de icono.

**Fuera de alcance (para futuras specs):**

- Icono de la app, splash y favicon.
- Iconos en el PDF de reclamo y en su vista previa.
- Iconos en los selectores de estado, moneda y meses.
- Elegir o editar el icono de una categoría.
- Animaciones de iconos.
- Quitar `react-native-svg` de `package.json`.

## Modelo de datos

No cambian las entidades, la base de datos ni los respaldos.
Solo se agregan estructuras de presentación.

```ts
// src/shared/presentation/constants/icon.constants.ts
export const Icons = {
  summary: { ios: "house", android: "home", web: "home" },
  // ...el resto de la tabla
} as const satisfies Record<string, SymbolViewProps["name"]>;

export type IconName = keyof typeof Icons;

// src/shared/presentation/components/icon.component.tsx
interface IconProps {
  name: IconName;
  color: string;
  size?: number; // 20 por defecto
}
```

### Catálogo

La columna Material se usa en Android y en web.

| `IconName`     | iOS (SF Symbol)                     | Material         | Uso                                         |
| -------------- | ----------------------------------- | ---------------- | ------------------------------------------- |
| `summary`      | `house`                             | `home`           | Pestaña Resumen                             |
| `purchases`    | `list.bullet.rectangle`             | `receipt_long`   | Pestaña Compras                             |
| `settings`     | `gearshape`                         | `settings`       | Pestaña Ajustes                             |
| `add`          | `plus`                              | `add`            | Nueva compra, un mes más, extender garantía |
| `remove`       | `minus`                             | `remove`         | Un mes menos                                |
| `close`        | `xmark`                             | `close`          | Cerrar, Cancelar                            |
| `back`         | `chevron.left`                      | `chevron_left`   | Volver                                      |
| `search`       | `magnifyingglass`                   | `search`         | Buscador                                    |
| `camera`       | `camera`                            | `photo_camera`   | Cámara, Permitir cámara, Adjuntar foto      |
| `gallery`      | `photo.on.rectangle`                | `photo_library`  | Galería                                     |
| `edit`         | `pencil`                            | `edit`           | Ingresar a mano                             |
| `save`         | `checkmark`                         | `check`          | Guardar compra                              |
| `delete`       | `trash`                             | `delete`         | Eliminar                                    |
| `document`     | `doc.richtext`                      | `picture_as_pdf` | Exportar PDF para reclamo                   |
| `share`        | `square.and.arrow.up`               | `share`          | Compartir PDF                               |
| `clearFilters` | `line.3.horizontal.decrease.circle` | `filter_alt_off` | Limpiar filtros                             |
| `active`       | `checkmark.shield`                  | `verified_user`  | Vigente, Garantía por defecto               |
| `expiring`     | `clock`                             | `schedule`       | Por vencer                                  |
| `expired`      | `xmark.shield`                      | `gpp_bad`        | Vencida                                     |
| `calendar`     | `calendar`                          | `event`          | Vencen este mes, Fecha de compra            |
| `reminder`     | `bell`                              | `notifications`  | Avisos                                      |
| `empty`        | `tray`                              | `inbox`          | Listas sin datos                            |
| `notFound`     | `magnifyingglass`                   | `search_off`     | Sin resultados, compra inexistente          |
| `error`        | `exclamationmark.circle`            | `error`          | Errores                                     |
| `info`         | `info.circle`                       | `info`           | Avisos emergentes, aviso de foto guardada   |
| `money`        | `banknote`                          | `payments`       | Moneda, Precio                              |
| `theme`        | `circle.lefthalf.filled`            | `contrast`       | Tema                                        |
| `light`        | `sun.max`                           | `light_mode`     | Claro                                       |
| `dark`         | `moon`                              | `dark_mode`      | Oscuro                                      |
| `backup`       | `arrow.up.doc`                      | `upload`         | Crear respaldo                              |
| `restore`      | `square.and.arrow.down`             | `download`       | Restaurar respaldo                          |
| `samples`      | `arrow.counterclockwise`            | `restart_alt`    | Restaurar datos de ejemplo                  |
| `product`      | `tag`                               | `sell`           | Producto                                    |
| `store`        | `bag`                               | `storefront`     | Tienda                                      |
| `technology`   | `laptopcomputer`                    | `laptop_mac`     | Tecnología                                  |
| `appliances`   | `refrigerator`                      | `kitchen`        | Electrodomésticos                           |
| `home`         | `sofa`                              | `chair`          | Hogar                                       |
| `tools`        | `hammer`                            | `construction`   | Herramientas                                |
| `sports`       | `bicycle`                           | `pedal_bike`     | Deportes                                    |
| `other`        | `shippingbox`                       | `package_2`      | Otros y cualquier icono desconocido         |

### Convenciones

- Tamaños: 24 en la barra de pestañas y el botón de nueva compra, 20 en botones y filas, 16 en etiquetas de campo y píldoras, 12 a 14 en estados, 32 en mensajes vacíos.
- El icono va a la izquierda del texto y usa el mismo color que él.
- La única excepción de color es el recuadro de categoría de cada compra.
- `Icon` es decorativo y se oculta a los lectores de pantalla. El nombre accesible lo pone el control que lo contiene.
- `getCategoryIcon(category)` traduce `category.icon` a un `IconName` y vive en `src/purchases/presentation/formatters/purchase.formatter.ts`.
- `getReadableColor(color, background)` devuelve el color con contraste mínimo de 3:1 y vive en `src/shared/presentation/utils/readable-color.ts`.

## Plan de implementación

1. **Base.** Leer la documentación de `expo-symbols` para SDK 58. Crear `icon.constants.ts` e `icon.component.tsx`. Agregar la fuente de `expo-symbols/androidWeights/regular` a `useFonts` en `src/app/_layout.tsx`. La app se ve igual que antes.
2. **Barra de pestañas.** En `tab-bar.component.tsx`, quitar el texto visible y usar `Icon` en las pestañas y en el botón de nueva compra. Pasar el nombre de cada pestaña a `accessibilityLabel`. Conservar la píldora oscura de la pestaña activa.
3. **Retirar los SVG.** Reemplazar `BackIcon` y `SearchIcon` por `Icon` en `purchase-detail.screen.tsx` y `purchases.screen.tsx`. Borrar `icons.component.tsx`.
4. **Color legible.** Crear `getReadableColor` con sus pruebas en `tests/shared/presentation/utils/readable-color.test.ts`. Debe aceptar los formatos `#RRGGBB` y `rgba(...)` que usa el tema. Actualizar el `README.md` de `utils`.
5. **Categoría en cada compra.** Crear `getCategoryIcon` con sus pruebas en `purchase.formatter.test.ts`. Usarla en `purchase-row.component.tsx` con el color ajustado sobre `colors.tile`. Borrar `getCategoryCode`.
6. **Botones compartidos.** Agregar la propiedad opcional `icon` a `PrimaryButton`, `DashedButton` y `TextButton` en `button.component.tsx`. Sin `icon` se ven como hoy.
7. **Acciones del detalle.** Poner icono en Eliminar, Extender garantía, Adjuntar foto, Exportar PDF, Agregar extensión y Compartir PDF. Quitar el `+` escrito en el texto de Extender garantía.
8. **Acciones de registro y filtros.** Poner icono en Cámara, Galería, Ingresar a mano, Guardar compra, Cancelar, Permitir cámara y Limpiar filtros. Reemplazar `✕`, `−` y `+` en `new-purchase.screen.tsx` y `purchase-form.screen.tsx`.
9. **Estados.** Agregar `icon` a `statusAppearance` y mostrarlo en `status-badge.component.tsx`. Usar los mismos iconos en la leyenda de `summary-card.component.tsx`, en lugar de `●`. Agregar icono a las dos estadísticas de `summary.screen.tsx`.
10. **Mensajes.** Agregar una propiedad `icon` a `EmptyMessage`. Mostrar `error` en `FieldError` y usar ese componente para los errores de `claim-sheet.component.tsx` y `extend-sheet.component.tsx`. Mostrar `info` en `toast.component.tsx` y en el aviso de foto de `purchase-form.screen.tsx`.
11. **Ajustes y avisos.** Agregar `icon` a `SwitchRow`, `Setting` y `ActionRow`. Usarlo en `settings.screen.tsx` y `reminders-section.component.tsx`.
12. **Selectores.** Agregar `icon` opcional a `Option` en `option-picker.component.tsx` y mostrarlo en `SegmentedControl` y `ChipPicker`. Usarlo en Claro, Oscuro y las píldoras de categoría del formulario y de Compras.
13. **Campos del formulario.** Agregar `icon` opcional a `Field`, `TextField` y las dos variantes de `DateField`, junto a la etiqueta. Usarlo en Producto, Tienda, Fecha de compra y Precio.

## Criterios de aceptación

**Barra de pestañas**

- [ ] La barra no muestra los textos Resumen, Compras ni Ajustes.
- [ ] Cada pestaña expone su nombre accesible: Resumen, Compras o Ajustes.
- [ ] La pestaña activa conserva la píldora oscura y `aria-selected`.
- [ ] El botón de nueva compra sigue separado de la barra y abre `/new-purchase`.

**Iconos**

- [ ] `src/shared/presentation/components/icons.component.tsx` no existe.
- [ ] Solo `icon.component.tsx` usa `SymbolView`.
- [ ] Ningún botón ni leyenda usa `✕`, `+`, `−` o `●` como icono de texto.
- [ ] Cada uso de la tabla del catálogo muestra su icono.
- [ ] Fuera de la barra, solo nueva compra, cerrar y los botones de un mes más o menos carecen de texto visible.
- [ ] Los selectores de estado, moneda y meses siguen solo con texto.

**Categorías**

- [ ] Las seis categorías del sistema muestran iconos distintos en la lista de compras.
- [ ] Una categoría con un icono desconocido muestra `other`.
- [ ] Las pruebas confirman un contraste de al menos 3:1 para los seis colores del sistema sobre `tile`, en tema claro y oscuro.
- [ ] No hay cambios en `src/categories/` ni en `src/shared/infrastructure/sqlite/migrations.ts`.

**Verificación**

- [ ] `npx expo lint`, `npx tsc --noEmit` y `npm test` terminan sin errores.
- [ ] Hay capturas web de Resumen, Compras, Ajustes, detalle, nueva compra y formulario en `playwright/`, en tema claro y oscuro.
- [ ] En esas capturas, con 360 px de ancho, ningún texto de botón, estado o selector aparece cortado por su icono.
- [ ] La consola web no muestra errores nuevos al recorrer esas pantallas.
- [ ] En Android, en emulador o teléfono, esas pantallas y la cámara muestran sus iconos.
- [ ] En Android, los iconos aparecen al abrir la app en modo avión con una compilación que incluya sus recursos.

## Decisiones

- **Sí:** `expo-symbols`. Ya está instalado, es un módulo de Expo y las categorías ya guardan nombres de SF Symbols.
- **No:** Lucide. Daría el mismo trazo en todas las plataformas, pero suma una dependencia.
- **No:** ampliar los SVG propios. Habría que dibujar y mantener unos 40 iconos.
- **Sí:** un catálogo con nombres propios. Las pantallas no dependen de los nombres de cada plataforma.
- **Sí:** misma barra sin texto. Cumple el pedido sin rediseñar la navegación.
- **No:** barra compacta ni botón de nueva compra dentro de la barra. Cambian más la composición.
- **Sí:** icono y texto en las demás acciones. Se entienden sin adivinar.
- **Sí:** ajustar el color de la categoría al mostrarlo. No toca datos guardados y sirve para categorías futuras.
- **No:** cambiar el color de Deportes. Exigiría migrar datos existentes.
- **Sí:** iconos solo en el selector de Tema. El de estado tiene cuatro opciones en una fila y no queda espacio.
- **Sí:** icono junto a la etiqueta del campo y no dentro de la caja. En web, el campo de fecha ya trae el icono del navegador.
- **Sí:** un solo icono `info` para todos los avisos emergentes. Distinguir éxito y error exigiría cambiar el estado del toast y todas sus llamadas.
- **Sí:** solo símbolos disponibles en iOS 16.4, el mínimo de SDK 58. Por eso Tienda usa `bag` y no `storefront` en iOS.
- **Sí:** verificar en web y Android. El desarrollo se hace en Windows, así que iOS se valida solo por tipos.

## Riesgos

| Riesgo                                                                       | Mitigación                                                                                                      |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| En Android y web, `SymbolView` deja el espacio vacío hasta cargar su fuente. | Cargar la fuente en `useFonts` antes de ocultar el splash. El espacio ya está reservado, así que nada se mueve. |
| La fuente de iconos falla al cargar y la barra queda sin texto ni iconos.    | La fuente va incluida en la app y no depende de la red. Los nombres accesibles siguen disponibles.              |
| El dibujo de los iconos en iOS no se comprueba en un dispositivo.            | Los tipos validan los nombres. La revisión visual queda pendiente para cuando haya un dispositivo iOS.          |
| Los iconos quitan espacio al texto en pantallas angostas.                    | Revisar las capturas a 360 px de ancho.                                                                         |

## Lo que **no** está en esta spec

- Icono de la app, splash y favicon.
- Iconos en el PDF de reclamo y en su vista previa.
- Iconos en los selectores de estado, moneda y meses.
- Edición de iconos de categorías.
- Animaciones de iconos.
- Retiro de `react-native-svg`.

Cada uno de estos puntos, si se hace, va en su propia spec.
