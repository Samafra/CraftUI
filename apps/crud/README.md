# CraftUI — Aplicación CRUD de referencia

Workspace independiente del catálogo, basado exclusivamente en las API públicas de CraftUI, React y TypeScript.

## Ejecutar

Desde la raíz del repositorio:

```bash
npm ci
npm run build:packages
npm run dev:crud
```

Abre http://127.0.0.1:5174. El servidor de desarrollo utiliza loopback y puerto fijo. Detener con Ctrl+C. El catálogo sigue disponible de forma independiente mediante npm run dev:catalog.

## Estado H.1

- Inicio, listado de tres registros ficticios, alta (borrador), detalle, edición (borrador), rutas y registros desconocidos.
- Enlaces reales por fragmento, historial del navegador, títulos y foco en el encabezado en cada navegación; botón de salto al contenido.
- Menú lateral en escritorio y barra de navegación en móvil. Tema e idioma (es-ES, ca-ES, en-US) persistentes con claves propias, sin afectar a las preferencias del catálogo.
- Contratos de dominio (Customer, CustomerInput, validación de datos tipados, fechas ISO), consulta paginada y CustomerService. Las entradas aún no procedentes de JSON se validan en H.2 antes de tratarse como tipos de dominio.
- Listado local de solo lectura y borradores explorables. No se conectan a ningún servidor: **no hay guardado, persistencia de registros, altas, ediciones ni bajas efectivas**. Las páginas de edición y alta anticipan el layout de H.3 y desechan el borrador al salir.

## Rutas

| Fragmento | Página |
|---|---|
| #/ | Inicio |
| #/clientes | Listado |
| #/clientes/nuevo | Alta |
| #/clientes/c001 | Detalle de un cliente de ejemplo |
| #/clientes/c001/editar | Edición de un cliente de ejemplo |

Los identificadores válidos emplean de 1 a 64 caracteres ASCII alfanuméricos, guion o guion bajo, comenzando por letra o número; nuevo está reservado. Se distinguen rutas desconocidas, ids inexistentes y escapes URI inválidos.

## Estructura

- src/app: rutas, preferences, copy, App y shell.
- src/domain: modelos, reglas de validación tipada y registros ficticios.
- src/pages: composición de las páginas H.1.
- src/services: contrato de CustomerService y consulta; todavía sin implementación.
- src/styles.css: estilos de aplicación y adaptación, reutilizando tokens de CraftUI.

El futuro servicio de H.2 adaptará CraftRemoteTableQuery a CustomerQuery (incluye filtro status explícito), validará JSON en runtime y permitirá lecturas cancelables. Las reglas tipadas iniciales recortan nombre y correo, comprueban longitud (120 y 254 caracteres), correo sintáctico, estado, fecha gregoriana y límite finito 0–1.000.000 EUR o null. La validación no certifica que un correo exista ni establece reglas de unicidad todavía. No se almacena información de clientes reales.

[Hoja de ruta](../../docs/CRUD-PLAN.md) · [Validación H.1](../../docs/VALIDATION-H1.md).
