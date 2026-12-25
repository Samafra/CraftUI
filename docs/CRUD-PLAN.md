# Fase H — Aplicación CRUD empresarial de referencia

Plan fijado en G.3. H.1 a H.4 están implementadas: consulta la [guía del workspace](../apps/crud/README.md). El objetivo es tener un consumidor React real de CraftUI con navegación y un listado obtenido mediante una llamada HTTP asíncrona; las altas, modificaciones y bajas operan contra el mismo servicio. Servirá de base para el consumidor CraftScript de I.

## Alcance funcional

La aplicación de ejemplo gestionará clientes ficticios. El diseño visual, iconografía y API serán originales de CraftUI. Se priorizan un flujo completo y fácil de entender y el uso de controles existentes, sin añadir dependencias de interfaz propietarias.

| Página | Contenido | Controles principales |
|---|---|---|
| Inicio | Resumen y acceso al listado | CraftPanel, CraftGrid, CraftLink, CraftBadge |
| Clientes | Listado remoto, búsqueda, filtro de estado, ordenación, tamaño y página | CraftDataTable, CraftButton, acciones por fila |
| Nuevo cliente | Formulario, revisión, guardar/cancelar | CraftForm, TextField, Select, DatePicker, CurrencyField, Stack |
| Editar cliente | Datos del servicio, formulario precargado, guardar/cancelar | Los mismos controles que el alta |
| Detalle | Visualización del registro, regreso al listado | CraftBreadcrumb, CraftPanel, CraftButton |
| Confirmar baja | Confirmación no destructiva por defecto | CraftConfirmDialog |
| Navegación común | Inicio, clientes, ubicación actual, tema, idioma | CraftSidebar, CraftNavigationBar, CraftBreadcrumb, CraftProvider |

La baja se inicia en el menú de acciones de la tabla o en el detalle; seleccionar filas no borra registros. Los datos se mantienen durante la sesión del servicio de demostración en memoria; reiniciar el servicio restaura la colección ficticia. No se presupone persistencia en base de datos, autenticación, permisos productivos ni publicación.

## Arquitectura

Propuesta para H.1 (nombres sujetos a la estructura que se valide):

```text
apps/crud/
  src/
    app/           composición, rutas, preferencias
    pages/         inicio, listado, alta, edición, detalle
    domain/        tipos y reglas de cliente
    services/      interfaz de servicio, adaptador HTTP
    features/      estado de consultas y mutaciones
  server/          servidor local de demostración y datos ficticios
  tests/           contratos y acciones del ejemplo
```

La app tendrá un workspace independiente y consumirá solo exports públicos de CraftUI. El servidor local usará HTTP y Node, preferiblemente sin otra dependencia si basta su biblioteca estándar. Durante desarrollo, un proxy de Vite en el mismo origen permite acceder a /api sin habilitar CORS indiscriminadamente. Se escuchará únicamente en loopback por defecto; no almacenar secretos ni abrir el servidor de ejemplo a Internet.

Se propone navegación por fragmentos con enlaces reales, sincronizada con el historial nativo (Inicio, Clientes, Nuevo, Detalle y Editar). Debe soportar enlace directo, atrás/adelante, ruta no encontrada y título/foco de página. Si se elige un router distinto en H.1, justificar el coste y conservar estas funciones.

## Contrato de dominio propuesto

| Campo | Tipo JSON | Significado |
|---|---|---|
| id | string | Identificador único, asignado por el servidor |
| name | string | Nombre obligatorio |
| email | string | Correo obligatorio ficticio |
| status | active o inactive | Estado de negocio, independiente del idioma |
| registrationDate | string ISO YYYY-MM-DD | Fecha sin zona |
| creditLimit | number o null | Importe demostrativo en EUR, no conversión ni cálculo financiero |

Alta y edición comparten un tipo NewCustomer/CustomerInput sin id. El servidor valida entradas, normaliza espacios, comprueba los estados permitidos, fecha, formato y límites numéricos. El id se toma de la ruta para editar, no de un valor libre del formulario. Desde H.3 el correo es único sin distinguir mayúsculas y minúsculas, tanto en alta como en edición (excluyendo el propio registro). Los valores formateados y las etiquetas traducidas no pertenecen al cuerpo de datos.

## Contrato HTTP propuesto

| Operación | Método y ruta | Respuesta de éxito |
|---|---|---|
| Listado | GET /api/customers | 200 {rows, totalItems} |
| Detalle | GET /api/customers/:id | 200 Customer |
| Alta | POST /api/customers | 201 Customer |
| Modificación | PUT /api/customers/:id | 200 Customer |
| Baja | DELETE /api/customers/:id | 204 sin cuerpo |

La consulta del listado representa CraftRemoteTableQuery: page, pageSize, search, filtro status y sortColumn/sortDirection cuando se solicita orden. El adaptador serializará con URLSearchParams. Los parámetros no reconocidos, inválidos o fuera de los límites definidos devolverán un error controlado. La colección se filtra primero, ordena con criterio estable y pagina por último. totalItems es la cantidad filtrada anterior al recorte. Una búsqueda sin resultados devuelve 200 con rows vacío y totalItems 0.

Errores previstos: 400 para entrada inválida, 404 para id inexistente, 405 para métodos no admitidos, 409 para correo duplicado, 500 para fallo interno controlado. Forma de error JSON: code (estable para lógica), message (mensaje seguro), fieldErrors opcional por clave de formulario. La app no muestra stack traces ni considera cualquier respuesta HTTP resuelta como un éxito; comprueba el estado y valida el JSON. No se asume que TypeScript valida datos en runtime.

La interfaz de servicio separará list(query, signal), get(id, signal), create(input), update(id, input) y remove(id). Las consultas admiten AbortSignal. El servicio HTTP es sustituible en pruebas por una implementación falsa. Los contratos no exponen clases de React Aria ni dependencias internas de CraftUI.

## Comportamiento obligatorio

- Listado: una única consulta efectiva; identidad de solicitud y cancelación al navegar o cambiar filtros. Una respuesta anterior no puede sustituir a la actual.
- Carga, error con reintento y vacío; mostrar únicamente filas de la consulta efectiva.
- Alta/edición: validación local y del servicio; conservar campos ante error; impedir doble envío mientras la escritura está pendiente. Solo tras éxito mostrar confirmación y reconciliar la consulta.
- Borrado: confirmación explícita, Cancelar con foco por defecto, sin borrar ante cancelación, no repetir mientras está pendiente. Tras éxito, quitar ids eliminados de la selección y refrescar; si se elimina la última fila de una página, pedir la última página válida.
- Una petición de escritura cancelada por el cliente puede haber sido procesada: no reintentar a ciegas; comprobar el estado del servicio. No usar la cancelación como garantía de rollback.
- Páginas accesibles mediante teclado, foco en el encabezado al navegar, sin desbordamiento de página en móvil, temas claro/oscuro y presentación regional de datos. Se mantendrá la identidad visual de CraftUI.
- Datos, selección y callbacks utilizan id y tipos de negocio, no textos formateados.
- Separar la indicación de error de lectura de la de escritura. Si una escritura ha tenido éxito pero el refresco falla, no ofrecer repetir la escritura.

## Subfases y criterios de aceptación

| Subfase | Entrega | Criterio de aceptación |
|---|---|---|
| H.1 | Workspace CRUD, estructura, rutas, diseño común y contratos | Aplicación arranca de forma independiente, páginas navegables, historial y ruta inválida; tipos y API pública |
| H.2 | Servicio HTTP local y listado remoto | Fetch real al servicio ficticio, filtro/orden/página, carga/error/reintento/vacío, cancelación y reconciliación de página; detalle por id |
| H.3 | Alta y modificación | POST/PUT al servicio, formulario reutilizable, reglas y errores, bloqueo de repetición, conservar borrador, refresco |
| H.4 | Baja, integración y auditoría | DELETE con confirmación y cancelación, página/selección reconciliadas, flujo CRUD completo, validación de consumidor y documentación |

Se propondrán de dos a cuatro comprobaciones manuales agrupadas por fase; los escenarios de red y datos se priorizarán en pruebas dirigidas y la regresión del repositorio. Antes de publicar código se ejecutará la validación correspondiente de paquetes, tipos, tests y navegador disponible. No se añadirán GitHub Actions. Las plataformas no probadas quedan explícitamente pendientes.

## Paso posterior: I — CraftScript

La entrega de H será React/TypeScript. Para evitar bloquearla por dependencias todavía no verificadas, I comenzará después de H con una prueba de integración sobre el compilador CraftScript y paquetes reales. Verificar los imports ESM, declaraciones .d.ts, arrays, genéricos, JSX/TSX, hooks de React, async/await, tipos de callbacks, eventos, módulos y empaquetado. No se debe asumir que el compilador ejecuta toda la sintaxis de TypeScript hasta probarlo. Si existe una diferencia, documentar la sintaxis real, validar una adaptación mínima y mantener el contrato de negocio e interacción.

Después, sustituir progresivamente el consumidor TypeScript por el equivalente CraftScript, conservando el servicio HTTP de H y sus pruebas. La aceptación exige compilar y ejecutar una app que carga registros desde ese servicio, crea, modifica y borra, navega por sus páginas y consume controles CraftUI. Ningún código CraftScript ni compatibilidad de compilador se certifica en G.3.


### Propuesta de ejecución de I

- I.1 — Prueba de compatibilidad real: comprobar la versión del compilador CraftScript, las declaraciones de paquetes, imports, JSX/TSX, hooks, tipos y async/await con un consumidor mínimo reproducible. Registrar las incompatibilidades sin asumir equivalencia completa con TypeScript.
- I.2 — Consumidor CRUD CraftScript: adaptar progresivamente las páginas y servicios de H, conservando el contrato HTTP, navegación y controles.
- I.3 — Validación integral y ejemplo didáctico: compilación, ejecución, pruebas de CRUD y documentación de la sintaxis realmente soportada. Subdividir según los resultados de I.1.

## Resultado I.1 y desglose de I.2

I.1 confirma una ruta viable con el compilador fijado: React.createElement sin JSX y comprobación de contratos externos con tsc --noEmit (no emisión), más Vite para los paquetes y CSS. No se presupone que el checker CSC valida declaraciones de otros paquetes. Ver [matriz técnica](VALIDATION-I1.md).

Propuesta de I.2, revisable si evoluciona el compilador:

- I.2.A: modelos de dominio y adaptador HTTP en CSC (lectura, alta, edición, baja, decodificación, errores).
- I.2.B: navegación, Inicio, listado remoto y detalle CSC.
- I.2.C: formulario, alta, edición y baja confirmada CSC.
- I.2.D: integración y regresión de paridad con H.4, sin reemplazar el consumidor TypeScript validado hasta verificar el nuevo.

I.3 consolida las pruebas y documentación didáctica. No se modificará el compilador CraftScript desde este repositorio ni se utilizará un fallback silencioso a TypeScript para emitir los módulos CSC.
