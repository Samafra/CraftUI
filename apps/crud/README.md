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

## Estado H.2

- Inicio con recuentos consultados al servidor, doce clientes ficticios, tabla remota, detalle HTTP y edición con datos precargados del servicio.
- Peticiones GET mediante fetch; paginación, búsqueda por nombre/correo insensible a tildes y caso, filtro estado, ordenación por columnas. La API calcula totalItems antes de paginar y usa id como desempate estable.
- Estado de carga, error y vacío, botón Simular error HTTP (devuelve realmente 500) y Reintentar. Cancelación con AbortController, identificación de solicitudes, ocultación de filas obsoletas, ajustes de página si el total disminuye.
- Distinción de ruta inválida, cliente inexistente (404) y error de lectura. El borrador de edición conserva los valores del registro consultado, sin guardarlos.
- Preferencias y navegación de H.1 sin cambios.
- **Servicio de solo lectura:** POST, PUT, DELETE y otros métodos devuelven 405. Guardado y baja corresponden a H.3/H.4. No hay persistencia, autenticación ni datos reales.

## Rutas

| Fragmento | Página |
|---|---|
| #/ | Inicio |
| #/clientes | Listado |
| #/clientes/nuevo | Alta (borrador) |
| #/clientes/c001 | Detalle de un cliente de ejemplo |
| #/clientes/c001/editar | Edición (borrador) |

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

## Estructura

- src/app: rutas, preferencias, mensajes, shell.
- src/domain: modelos y reglas de validación.
- src/pages: composición de las páginas.
- src/services: contrato CustomerService, adaptador HTTP de lectura y decodificación.
- src/features: identidad/cancelación de peticiones, mapeo de consulta y resumen.
- server: fixtures (solo servidor), validación de parámetros, filtro/orden/paginación y servidor HTTP de Node.

Los datos de cliente son de solo lectura en H.2, incluso en los formularios visuales. Los recuentos de inicio son tres consultas de lectura sobre el servicio de demostración estático; no son una transacción de base de datos.

[Hoja de ruta](../../docs/CRUD-PLAN.md) · [Validación H.2](../../docs/VALIDATION-H2.md).
