# Catálogo previsto y hoja de ruta CraftUI

El alcance funcional se planifica por incrementos. Las fases A a H y I.1 están implementadas; las fases posteriores son objetivos y podrán subdividirse.

## Catálogo

| Familia | Controles previstos |
|---|---|
| Fundamentos | Tokens, tema, tipografía, espaciado, iconos, separación, foco |
| Layout | Container, Grid, GridItem, Stack, Spacer, Divider, Panel; encabezados y tarjetas adicionales previstos |
| Acciones | Button, IconButton, ButtonGroup, DropdownMenu, SplitButton |
| Formularios | TextField, TextArea, NumberField, CurrencyField, PasswordField, SearchField, Checkbox, RadioGroup, Switch, Select, ComboBox, MultiSelect, DatePicker, DateRangePicker, TimeField, Slider, FileUpload |
| Navegación | Link, Breadcrumb, Tabs, Menu, Sidebar, NavigationBar, Pagination, Stepper |
| Datos | DataTable, List, Tree, estados de datos, selección, filtros, ordenación, paginación, acciones por fila |
| Feedback | Alert, Badge, Toast, Spinner, Progress, Skeleton, EmptyState, errores |
| Overlays | Dialog, ConfirmDialog, Drawer, Popover, Tooltip |
| Integración | Formularios tipados, mensajes i18n, fetch asíncrono, estados de carga/error y CRUD |

## Incrementos propuestos

| Fase | Entrega |
|---|---|
| A.1 | Arquitectura, catálogo, versiones, prueba de concepto de seis componentes |
| A.2 | Estructura definitiva npm workspaces, packages, exports, build, aislamiento CSS, catálogo inicial |
| B | Identidad visual propia, tokens, temas claro/oscuro, tipografía, iconos y fundamentos |
| C | Layout, botones y componentes de formulario |
| D | Selectores avanzados, fechas, validación y formularios complejos |
| E | Navegación, feedback, diálogos y overlays |
| F | DataTable avanzado y operaciones sobre colecciones (locales y remotas) |
| G | Catálogo interactivo, accesibilidad, internacionalización y documentación |
| H | Aplicación CRUD React con servicio asíncrono, rutas, altas, ediciones y bajas; estados de carga, error y vacío |
| I | Integración CraftScript: compilación de un consumidor real, ejemplo CRUD equivalente y pruebas del contrato |
| J | Optimización, empaquetado, auditoría de licencias, documentación final y candidato de publicación |

La numeración es una propuesta a partir de A.2; cada fase podrá subdividirse cuando se defina su alcance. H e I dependen de la madurez de la tabla, los formularios y el compilador CraftScript, no de reconstruir una biblioteca empresarial completa.

## A.1

Se implementaron los seis controles en un laboratorio. El usuario confirmó la validación en macOS Monterey: 4/4 comprobaciones manuales y validaciones automáticas correctas.

## A.2

Se implementó la estructura modular, la API de paquetes, los estilos compilados y el consumidor externo. El catálogo utiliza los seis componentes de A.1. El usuario confirmó en macOS Monterey las tres comprobaciones manuales y validaciones automáticas.

## B

Se formalizó la identidad visual, 66 tokens por tema, modos claro/oscuro/sistema e iconografía de 27 nombres propios. El catálogo conserva los seis controles y añade muestras de paleta, tipografía, espaciado e iconografía.

El usuario confirmó las 3 comprobaciones manuales y validaciones automáticas de B en su Mac.

## C (subdivisión)

- C.1: fundamentos de layout (Container, Grid, Stack, Spacer, Divider y paneles).
- C.2: acciones y botones avanzados.
- C.3: componentes de formulario básicos.

Se concretará el alcance de las siguientes subfases conforme avance el proyecto.

## C.1

Se implementaron Container, Grid, GridItem, Stack, Spacer, Divider y Panel como componentes públicos, con puntos de ruptura y estilos de ambos temas, y se añadieron ejemplos al catálogo. El usuario confirmó las 3 comprobaciones manuales y validaciones automáticas en su Mac.

## C.2

Se amplió CraftButton y se implementaron IconButton, ButtonGroup, DropdownMenu y SplitButton. Incluye teclado, estados accesibles, temas y catálogo. Próxima subfase: C.3, componentes básicos de formulario.

## C.3

Se amplió CraftTextField y se incorporaron TextArea, NumberField, Checkbox, RadioGroup y Switch. Incluye contratos controlados, validación nativa, mensajes asociados, teclado, ambos temas y formulario de preferencias de ejemplo. Con C.3 finaliza la implementación de C, pendiente de confirmación local.

## D (subdivisión propuesta)

- D.1: campos especializados CurrencyField, PasswordField y SearchField.
- D.2: Select ampliado, ComboBox y MultiSelect.
- D.3: DatePicker ampliado, DateRangePicker y TimeField.
- D.4: Slider, FileUpload y composición/validación de formularios complejos.

El alcance podrá subdividirse según la complejidad; no constituye funcionalidad implementada.

## D.1

Se añadieron CurrencyField, PasswordField y SearchField; el campo numérico comparte la implementación interna de la edición localizada. El catálogo ofrece ejemplos de moneda, contraseña y filtrado local. Próxima subfase: D.2, Select ampliado, ComboBox y MultiSelect.

## D.2

Se amplió Select con propiedades de formulario y limpieza; se incorporaron ComboBox con filtrado local y MultiSelect con selección múltiple y envío de ids. Próxima subfase: D.3, DatePicker ampliado, DateRangePicker y TimeField.

## D.3

DatePicker ampliado con límites, días no disponibles, validación y FormData; DateRangePicker con extremos inclusivos y TimeField con edición segmentada. Próxima subfase: D.4, Slider, FileUpload y composición/validación de formularios complejos.

## D.4

Slider de uno o dos valores, FileUpload mediante selector de archivos nativo y CraftForm que compone controles, validación nativa, reglas cruzadas y datos de formulario. El catálogo demuestra la preparación de una solicitud con adjuntos ficticia. Con D.4 finaliza la implementación de la fase D; la validación en el equipo del usuario sigue pendiente de confirmación.

## E (subdivisión propuesta)

- E.1: Link, Breadcrumb y Tabs.
- E.2: Menu de navegación, Sidebar y NavigationBar.
- E.3: Pagination y Stepper.
- E.4: Alert, Badge, Toast, Spinner, Progress, Skeleton y EmptyState.
- E.5: Dialog ampliado, ConfirmDialog, Drawer, Popover y Tooltip.

La fase E se subdivide por familias para limitar el tamaño de cada cambio; podrá ajustarse según la complejidad. Próxima subfase: E.1.

## E.1

Link utiliza navegación de ancla real; Breadcrumb representa la jerarquía de ancestros y la página actual; Tabs combina paneles con selección controlada o interna, modos de activación y orientación. El catálogo incluye enlaces entre secciones, una ruta de expediente y pestañas horizontales y verticales. Próxima subfase: E.2, Menu de navegación, Sidebar y NavigationBar.

## E.2

CraftMenu representa enlaces de navegación y grupos desplegables; CraftSidebar incorpora cabecera, pie y contracción opcional; CraftNavigationBar organiza enlaces horizontalmente con salto de línea. La ruta actual pertenece al consumidor y el catálogo la sincroniza con los fragmentos nativos del navegador. La validación local del usuario queda pendiente. Próxima subfase: E.3, Pagination y Stepper.

## E.3

CraftPagination presenta rangos de registros, navegación numérica acotada o compacta y selección opcional de tamaño. CraftDataTable reutiliza su modo compacto sin cambiar la API de la tabla. CraftStepper representa pasos ordenados con estados de negocio y navegación controlada, limitada a pasos anteriores por defecto o libre si se solicita. El catálogo incluye un listado y un proceso de alta ficticio. Próxima subfase: E.4, Alert, Badge, Toast, Spinner, Progress, Skeleton y EmptyState.

## E.4

Alert y Badge representan severidad y estados mediante texto, iconos y tokens propios; Toast gestiona la presentación de una colección controlada con anuncios y cierre manual u opcionalmente temporizado; Spinner, Progress y Skeleton representan la carga; EmptyState compone texto, icono y acciones. Incluye reducción de movimiento, temas y catálogo. Próxima subfase: E.5, Dialog ampliado, ConfirmDialog, Drawer, Popover y Tooltip.

## E.5

Dialog mantiene la API de A.1 y añade tamaño, descripción, pie configurable, confirmación controlada y política de cierre. ConfirmDialog incorpora alertdialog y foco inicial no destructivo; Drawer reutiliza el modal en posición inicial, final o inferior; Popover y Tooltip emplean los activadores y posicionamiento de React Aria. Con E.5 finaliza la implementación de E; la confirmación en el equipo del usuario sigue pendiente.

## F (subdivisión propuesta)

- F.1: DataTable avanzado local (filtros, ordenación, selección y acciones por fila; conservar la API existente).
- F.2: contratos controlados para datos remotos (paginación, ordenación, filtros, carga, error y vacío, sin acoplar la librería a un servicio).
- F.3: List y Tree, selección y operaciones de colecciones.

Esta separación reduce el tamaño y riesgo de los cambios; se concretará el alcance en cada subfase.

## F.1

CraftDataTable conserva la API de selección simple y paginación compacta; añade búsqueda por texto explícito, filtros combinables, ordenación interna o controlada, selección múltiple que se conserva entre páginas y filtros, exclusión de filas no seleccionables, acciones por fila y paginación numérica opcional. El catálogo demuestra edición y eliminación de expedientes ficticios con confirmación. Próxima subfase: F.2, contratos controlados para datos remotos.

## F.2

CraftDataTable incorpora un contrato remoto controlado con consulta atómica y datos ya paginados, estados de carga/error/vacío, reintento opcional, selección entre páginas y filtro/orden remotos sin predicados locales. El catálogo simula un servicio asíncrono cancelable. Próxima subfase: F.3 (List y Tree, selección y operaciones de colecciones).

## F.3

CraftList y CraftTree incorporan colecciones interactivas locales mediante GridList y Tree de React Aria, con selección simple/múltiple, expansión controlada o interna, acciones por elemento, contenido personalizado y estados vacío/deshabilitado. El catálogo demuestra retirada confirmada de documentos y ramas y restaura datos ficticios. Finaliza la implementación de F; sigue pendiente la confirmación local del usuario.

## G (subdivisión implementada)

- G.1: revisión del catálogo y auditoría transversal de accesibilidad y adaptación.
- G.2: contratos de internacionalización, textos y formatos.
- G.3: documentación y ejemplos de consumo; preparación de la aplicación CRUD de H.

Se concretó cada subfase según los hallazgos de la anterior.

## G.1

Auditoría del catálogo completo con axe-core, dos temas y cuatro anchos (320, 390, 768 y 1280 px), navegación por teclado y estados dinámicos. Se corrigen las áreas de interacción de segmentos de fecha y hora y se incorpora salto al contenido, foco de sección y ubicación actual sincronizada con el historial nativo. La revisión automatizada no equivale a una certificación de accesibilidad; queda pendiente la comprobación en macOS. Ver [validación G.1](VALIDATION-G1.md). Próxima subfase: G.2, contratos de internacionalización, textos y formatos.

## G.2

CraftProvider coordina un diccionario propio tipado y la región utilizada por React Aria. Se incorporan español, catalán e inglés, sustitución parcial de mensajes, formatos Intl y cambio de región sin reinicializar el estado del consumidor. La muestra regional mantiene el resto del catálogo en español. Ver [internacionalización](I18N.md) y [validación](VALIDATION-G2.md). Próxima subfase: G.3, documentación y ejemplos de consumo; preparación del CRUD de H.

## G.3

Guía práctica de uso, ejemplos completos para construir un consumidor React independiente (alta local y listado asíncrono simulado), y diseño del CRUD empresarial. Ver [guía](GETTING-STARTED.md), [ejemplos](EXAMPLES.md), [contrato y plan CRUD](CRUD-PLAN.md) y [validación](VALIDATION-G3.md). La fase G queda implementada; no se presupone confirmación local de G.1 o G.2.

## H (subdivisión propuesta)

- H.1: workspace independiente, shell de navegación, rutas y contratos de dominio/servicio.
- H.2: servicio HTTP local con datos ficticios, tabla asíncrona remota y consulta de detalle.
- H.3: alta y edición remotas, formulario reutilizable y gestión de errores.
- H.4: baja confirmada remota, integración y auditoría del flujo completo.

El plan detallado y los criterios están en [CRUD-PLAN.md](CRUD-PLAN.md). I abordará la integración del compilador CraftScript sobre el consumidor y servicio de H, con pruebas reales de compatibilidad. Próxima subfase: H.1.

## H.1

Workspace independiente @craftui/crud, navegación nativa por fragmentos, Inicio/Clientes/Nuevo/Detalle/Editar y recuperación de rutas inválidas; shell responsive, tema e idioma persistentes, contratos de dominio y servicio. Las tres filas son datos de demostración locales y los formularios borradores sin guardado. No se ha implementado HTTP ni mutaciones. Ver [guía del workspace](../apps/crud/README.md) y [validación](VALIDATION-H1.md). Próxima subfase: H.2, servicio HTTP y lectura remota.

## H.2

Servicio HTTP Node local con proxy Vite, doce clientes ficticios propiedad del servidor, contratos GET de listado y detalle, paginación, búsqueda, filtro y ordenación en backend. Adaptador fetch con decodificación JSON, peticiones cancelables y estados carga/error/vacío/reintento. Inicio y edición leen datos remotos. Las escrituras devuelven 405 y los borradores aún no guardan. Ver [guía del workspace](../apps/crud/README.md) y [validación](VALIDATION-H2.md). Próxima subfase: H.3, alta y modificación.


## H.3

Alta POST y modificación PUT mediante el servicio HTTP de demostración, almacenamiento en memoria por instancia, validación de JSON y dominio, correo único y rechazo de conflictos. Formulario CraftForm compartido, conservación del borrador ante error, bloqueo de múltiples envíos y confirmación separada del refresco de lectura. Sin nuevas dependencias. DELETE sigue devolviendo 405. Ver [guía del workspace](../apps/crud/README.md) y [validación](VALIDATION-H3.md). Próxima subfase: H.4, baja e integración completa.


## H.4

CRUD completo React/TypeScript mediante HTTP: baja DELETE 204 desde tabla y detalle con CraftConfirmDialog, selección controlada reconciliada, conservación de consulta (filtros, orden y página válida), bloqueo compartido de mutaciones, tratamiento de 404 concurrente y respuesta incierta. El usuario confirmó H.3 en macOS Monterey; H.4 queda pendiente de su validación local. No se reutilizan ids durante la sesión. Sin nuevas dependencias, publicación npm ni persistencia real. Ver [guía del workspace](../apps/crud/README.md) y [validación](VALIDATION-H4.md). La fase H queda implementada; próxima: I.1, prueba de compatibilidad CraftScript con los paquetes reales. Ver [plan](CRUD-PLAN.md#paso-posterior-i--craftscript).


## I.1

Prueba de interoperabilidad sobre CraftScript 1.2.0, commit 04dc12369789363144ef99078efdd674be78b2ac (I.5.I del compilador). Dos módulos CSC reales ejecutan React.createElement, hooks, callbacks, tabla y lectura HTTP asíncrona con Vite y exports públicos de CraftUI. El perfil compatible admite la sintaxis de tipos probada y elimina anotaciones; JSX/TSX siguen sin soportarse y los contratos npm se delegan. Una prop incorrecta externa no es detectada por el checker CSC, por lo que se incorpora comprobación independiente tsc --noEmit contra declaraciones reales, sin generar JS TypeScript. H.4 fue validada en macOS por el usuario; I.1 requiere su validación local. Ver [prueba](../examples/craftscript-probe/README.md) y [matriz](VALIDATION-I1.md). Siguiente I.2.A: dominio y adaptador de servicio CSC, conservando el contrato HTTP.
