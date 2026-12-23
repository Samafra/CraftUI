# H.1 — Aplicación CRUD independiente, rutas y contratos

## Entrega

Workspace @craftui/crud, scripts de desarrollo/build, shell adaptable con componentes públicos de CraftUI, páginas Inicio, Clientes, Nuevo, Detalle, Editar y estados de página/registro desconocido. Las rutas por hash conservan historial nativo, enlace directo, título y foco al navegar. Las preferencias de tema y de idioma se guardan por separado del catálogo. Se incluyen modelos y validación de datos tipados, fechas ISO, consulta de clientes y contrato CustomerService.

Tres clientes ficticios de solo lectura y dos borradores de formulario ilustran la navegación. No se simula el éxito de un guardado. Las llamadas HTTP corresponden a H.2, las escrituras a H.3/H.4. No hay persistencia de registros, autenticación ni compatibilidad CraftScript certificada. No se añaden dependencias externas ni GitHub Actions; se actualiza el lockfile por el nuevo workspace.

## Resultados

- Build de paquetes, catálogo y aplicación CRUD; TypeScript y consumidor independiente: correctos.
- Vitest: 112/112 (108 anteriores y 4 nuevas pruebas de rutas, identificadores, fechas y validación de dominio).
- Playwright: 42/42 pruebas anteriores de catálogo y 2/2 nuevas de CRUD en la ejecución dirigida final (44 escenarios aprobados en total). La prueba de idioma/tema inicialmente falló por el localizador de una etiqueta implícita; se ajustó al rol accesible combobox. Tras eliminar un encabezado duplicado, se volvió a comprobar el tipado, build CRUD y ambas pruebas específicas, con éxito. La regresión del catálogo no se repitió al no cambiar la biblioteca.
- La auditoría axe WCAG A/AA de las páginas de nuevo cliente y clientes en catalán/oscuro a 320 px no detectó infracciones ni desbordamiento de página. Se inspeccionaron visualmente el listado a 1280 px y el formulario a 320 px. No equivale a certificar WCAG ni Safari/VoiceOver.
- Vite advierte sobre el tamaño de algunos chunks; no impide compilar. La optimización se planifica más adelante.

## Validación abreviada en macOS

```bash
git switch develop
git pull --ff-only origin develop
npm ci
npm run validate && npm run dev:crud
```

Abrir http://127.0.0.1:5174.

1. Navegar de Inicio a Clientes; abrir el menú Acciones de Ana García, Ver detalle, Editar y volver con el historial. Abrir http://127.0.0.1:5174/#/clientes/no-existe y comprobar el estado de registro no encontrado.
2. En Nuevo cliente escribir un borrador, cambiar idioma y observar que se conserva mientras no cambie de página; no existe acción Guardar en H.1.
3. Cambiar tema, estrechar la ventana y comprobar navegación y legibilidad; recargar y verificar que se conserva la preferencia.

Pendiente de confirmación en macOS Monterey. El catálogo no se modifica funcionalmente.

Próxima fase: H.2 — servicio HTTP local real y lectura remota.
