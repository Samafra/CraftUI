# CraftUI — Aplicación CRUD de referencia

Workspace independiente del catálogo, basado exclusivamente en las API públicas de CraftUI, React y TypeScript.

## Ejecutar

Desde la raíz del repositorio:

```bash
npm ci
npm run build:packages
npm run dev:crud
```

Abre http://127.0.0.1:5174. Vite inicia automáticamente un **servidor HTTP Node independiente en loopback**, con puerto interno efímero y un proxy del mismo origen para /api. No se necesita otra Terminal, una base de datos ni CORS. Ctrl+C detiene la aplicación y su backend. El catálogo sigue disponible de forma independiente mediante npm run dev:catalog.

Para comprobar el servicio directamente, mientras la aplicación se ejecuta en otra terminal:

```bash
curl 'http://127.0.0.1:5174/api/customers?page=1&pageSize=5'
curl 'http://127.0.0.1:5174/api/customers/c001'
```

La versión compilada se puede previsualizar con `npm run build -w @craftui/crud` y `npm run preview -w @craftui/crud` (también inicia el backend). Los assets estáticos por sí solos no incluyen el servicio; no es una aplicación de producción.

## Estado H.4 — CRUD completo

- Inicio con recuentos consultados al servidor, doce clientes ficticios iniciales, tabla remota, detalle HTTP y edición con datos precargados del servicio.
- Peticiones GET mediante fetch; paginación, búsqueda por nombre/correo insensible a tildes y caso, filtro estado, ordenación por columnas. La API calcula totalItems antes de paginar y usa id como desempate estable.
- Estado de carga, error y vacío, botón Simular error HTTP (devuelve realmente 500) y Reintentar. Cancelación con AbortController, identificación de solicitudes, ocultación de filas obsoletas, ajustes de página si el total disminuye.
- Distinción de ruta inválida, cliente inexistente (404) y error de lectura. El formulario compartido de edición carga los valores del registro consultado.
- Preferencias y navegación de H.1 sin cambios.
- Alta y modificación reales mediante POST/PUT. Guardar valida, bloquea envíos repetidos, conserva los campos ante error y vuelve al listado tras el éxito. Cancelar descarta el borrador sin escribir.
- Baja real mediante DELETE desde las acciones de fila o el detalle, con confirmación explícita, Cancelar con foco inicial y bloqueo de escrituras simultáneas. Seleccionar filas no elimina registros.
- Después de una baja se actualiza la consulta conservando búsqueda, filtro, orden, tamaño y página válida. Se retira el id de la selección y se conservan las demás filas seleccionadas; al salir del listado se limpia la selección.
- El servicio mantiene cambios en memoria hasta reiniciarlo. Los métodos no admitidos devuelven 405. No hay base de datos, autenticación ni datos reales.

## Rutas

| Fragmento | Página |
|---|---|
| #/ | Inicio |
| #/clientes | Listado |
| #/clientes/nuevo | Alta |
| #/clientes/c001 | Detalle de un cliente de ejemplo |
| #/clientes/c001/editar | Edición |

Los identificadores válidos emplean de 1 a 64 caracteres ASCII alfanuméricos, guion o guion bajo, comenzando por letra o número; nuevo está reservado.

## Contrato de lectura

GET /api/customers acepta parámetros opcionales:

| Parámetro | Valores |
|---|---|
| page | entero 1–1.000.000; por defecto 1 |
| pageSize | entero 1–100; por defecto 10; interfaz 5/10/20 |
| search | hasta 120 caracteres; por defecto vacío |
| status | active o inactive; omitir para todos |
| sortColumn | name, email, status, registrationDate o creditLimit |
| sortDirection | ascending o descending; obligatorio junto a sortColumn |

Se rechazan parámetros repetidos, desconocidos, valores no válidos y orden incompleto (400). La respuesta es {rows,totalItems}; una página fuera de rango tiene rows vacío y el total efectivo, de modo que el consumidor pueda corregir la página. Los límites de crédito nulos se ordenan al final en ambas direcciones. GET /api/customers/:id devuelve Customer (200) o error seguro (404). Las respuestas JSON se validan en runtime en el adaptador: tipos de dominio, fechas, ids únicos, longitud de página y correspondencia del id al detalle.

El encabezado de demostración X-CraftUI-demo-failure: 1 provoca un HTTP 500 solo para esa petición; no cambia el servicio global ni los registros. La latencia simulada se aplica en el backend para observar estados de carga/cancelación. Los mensajes visibles se traducen en la app; no se muestran trazas ni mensajes técnicos del servicio.

## Contrato de escritura

| Operación | Método | Resultado |
|---|---|---|
| Alta | POST /api/customers | 201 Customer, encabezado Location |
| Modificación | PUT /api/customers/:id | 200 Customer con el mismo id |
| Baja | DELETE /api/customers/:id | 204 sin cuerpo |

POST y PUT reciben JSON (Content-Type application/json, máximo 16 KiB) con exactamente name, email, status, registrationDate y creditLimit. El id no se envía en el cuerpo. El servidor recorta espacios de nombre/correo, comprueba los tipos y reglas de dominio, y asigna ids únicos no reutilizables durante la sesión. Correo único sin distinguir mayúsculas/minúsculas; en edición se excluye el propio registro. Los errores se devuelven como {code,message,fieldErrors?}: 400 cuerpo o valores inválidos, 404 id inexistente, 409 correo duplicado, 405 método no admitido y 500 fallo de demostración. La interfaz traduce únicamente códigos de campo conocidos.

Ejemplo (usar datos ficticios):

```bash
curl -X POST 'http://127.0.0.1:5174/api/customers' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Cliente de prueba","email":"prueba@example.test","status":"active","registrationDate":"2026-12-23","creditLimit":null}'
```

Para actualizar, usar PUT y la ruta con el id recibido; enviar los cinco campos. El botón Guardar envía la operación apropiada. La casilla Simular error HTTP al guardar falla una sola petición con 500 y no modifica los registros; queda desmarcada tras el envío. El formulario mantiene los valores para corregirlos. Durante el guardado se bloquea otro envío incluso si se cambia de página. Navegar no cancela la escritura; si se abandona el formulario, el resultado se anuncia sin forzar otra navegación. Los errores de red o respuesta inválida no permiten asegurar si se aplicó una escritura: antes de repetirla conviene verificar el listado, y no hay reintento automático. Si el guardado fue correcto pero el listado falla, Reintentar solo repite la lectura.

Para eliminar, se envía DELETE al id sin cuerpo ni parámetros. Por ejemplo, **solo con datos ficticios**:

```bash
curl -i -X DELETE 'http://127.0.0.1:5174/api/customers/c001'
```

La interfaz presenta un diálogo con el registro concreto; Cancelar o Escape no ejecutan la operación. Durante la petición se bloquean confirmaciones y cierres repetidos. Si se marca Simular error HTTP al eliminar, el servicio devuelve 500 antes de mutar y se permite una nueva confirmación. Un 404 al borrar indica que el registro ya no existe, no un éxito de la petición. Si se pierde la respuesta, se avisa y refresca: no se reintenta automáticamente. Si DELETE fue confirmado y falla el GET, Reintentar solo repite el GET. Tras eliminar desde el detalle se vuelve al listado, y una URL antigua de un id eliminado muestra Cliente no encontrado.

## Estructura

- src/app: rutas, preferencias, mensajes, shell.
- src/domain: modelos y reglas de validación.
- src/pages: composición de las páginas.
- src/services: contrato CustomerService, adaptador HTTP de lectura/escritura y decodificación.
- src/features: identidad/cancelación de peticiones, mapeo de consulta y resumen. App coordina el bloqueo de las tres mutaciones, confirmación y reconciliación.
- server: fixtures (solo servidor), validación de parámetros, filtro/orden/paginación y servidor HTTP de Node, reserva de ids y mutaciones en memoria.

Los recuentos de inicio son tres consultas de lectura sobre el servicio de demostración mutable; no son una transacción de base de datos. Reiniciar Vite restablece los fixtures.

[Hoja de ruta](../../docs/CRUD-PLAN.md) · [Validación H.2](../../docs/VALIDATION-H2.md) · [Validación H.3](../../docs/VALIDATION-H3.md) · [Validación H.4](../../docs/VALIDATION-H4.md).
