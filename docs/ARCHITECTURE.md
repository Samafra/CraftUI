# A.1–C.1 — Arquitectura y decisiones

## Propósito

CraftUI será una biblioteca React reutilizable para aplicaciones de gestión: formularios, navegación, tablas, operaciones asíncronas y flujos CRUD. El ejemplo A.1 verifica la viabilidad de las piezas fundamentales, no pretende igualar la superficie de una biblioteca existente ni ofrecer aún un CRUD.

## Decisión C — responsabilidades

| Capa | Tecnología y versión inicial | Responsabilidad |
|---|---|---|
| Renderizado | React / React DOM 19.2.9 | Composición declarativa, estado y ciclo de vida |
| Interacción | React Aria Components 1.23.0 | Semántica, teclado, foco, colecciones y overlays |
| Fechas | @internationalized/date 3.12.4 | Fechas de calendario sin dependencia de zona horaria |
| Apariencia | Tailwind CSS 3.4.17 + CSS variables | Utilidades prefijadas y tokens semánticos |
| Variantes | Class Variance Authority 0.7.1 | Variantes tipadas; clsx 2.1.1 como soporte |
| Iconos | Lucide React 1.94.0 | Iconos vectoriales de licencia abierta |
| Autoría | TypeScript 5.9.3 | Contratos públicos y generics; transición ulterior a CraftScript |
| Laboratorio | Vite 7.3.8 | Servidor de desarrollo y compilación |
| Pruebas | Vitest 5.1.2, Testing Library, Playwright, axe-core | Pruebas reproducibles unitarias, del navegador y de accesibilidad automatizada |

React Aria resuelve interacciones complejas sin imponer una estética; no se mezcla con Radix en el prototipo. Tailwind se usa internamente, sin Preflight y con prefijo `cu-`, para reducir interferencias con apps consumidoras. CVA centraliza combinaciones de variantes; no contiene reglas de negocio. El consumidor importa únicamente la API CraftUI, y no necesita aprender estas tecnologías para usar sus componentes. Las dependencias directas se fijan en package.json y las transitivas en package-lock.json.

Tailwind 3.4 se conserva inicialmente para no imponer el umbral moderno de navegadores de v4 (Safari 16.4+). Vite se configura con objetivo Safari 15.6 y ES2022, sin que eso signifique por sí solo compatibilidad certificada. La fase B conserva fuentes de sistema (sin descargas, sin incorporar una fuente propietaria), con una escala tipográfica propia.

Referencias: [Tailwind / compatibilidad](https://tailwindcss.com/docs/compatibility), [Node.js 22 / plataformas](https://github.com/nodejs/node/blob/v22.x/BUILDING.md#platform-list), [React Aria](https://react-spectrum.adobe.com/react-aria/), [CVA](https://cva.style/docs).

## Dirección de dependencias

```text
Aplicación consumidora React / futura CraftScript
                    |
                API CraftUI
          /         |          \
 React Aria    tokens + CVA    iconos
          \         |          /
             DOM / CSS / React
```

No depende del compilador CraftScript por ahora. Los componentes usan JSX y props TS estándar; la futura integración verificará que el compilador interpreta los contratos, JSX, generics, importaciones y tipos de terceros sin duplicar la implementación.

## Estructura actual (C.1)

```text
packages/
  tokens/      valores semánticos tipados
  theme/       temas claro/oscuro/sistema, genera variables CSS a partir de tokens
  icons/       adaptación de iconos con nombres propios
  react/       componentes, provider, contratos y estilos exportables
apps/
  catalog/     catálogo ejecutable; consumidor de los paquetes
docs/          arquitectura, guías, decisiones y validación
tests/         integración, regresión y fixture de consumo externo
e2e/           interacción en navegador
scripts/       limpieza y comprobación de tarballs
```

npm workspaces enlaza los cinco paquetes en el repositorio. La dirección del build es tokens → theme e icons → react → catalog. Los paquetes de biblioteca exportan ESM y declaraciones TS, no fuentes ni alias de Vite; React y React DOM son peer dependencies donde corresponde. El catálogo no accede a módulos internos. Los nombres `@craftui/*` son identificadores de trabajo privados, no se ha reservado ni publicado ningún nombre en npm. La licencia propia sigue pendiente de decisión del titular.

El CSS de controles se genera con Tailwind 3.4 sin Preflight y solo con selectores propios `craft-` o utilidades `cu-`. El CSS del tema declara únicamente variables `--craft-*` en `:root`, sin reset global; los estilos globales del catálogo viven exclusivamente en la app. Se elige un tema a nivel del documento para que los diálogos y calendarios renderizados en portales compartan variables. No constituye aislamiento frente a reglas CSS generales impuestas por terceros ni implementa todavía múltiples temas simultáneos. B formaliza la identidad visual y ofrece los modos claro, oscuro y sistema mediante el atributo data-craft-theme en la raíz y una media query. El tema sin atributo es claro para mantener compatibilidad; la aplicación de catálogo elige sistema al iniciarse. Consultar [sistema de diseño](DESIGN-SYSTEM.md).

La aplicación consumidora independiente se instala con los tarballs reales de los cuatro paquetes, fuera de los workspaces, valida imports públicos y tipos con tsc, renderiza componentes ESM y compila con Vite. El build por defecto no publica artefactos en npm. Consultar [guía de consumo](CONSUMER.md).

## Contratos A.1

- `CraftButton`: variantes primary, secondary, danger; tamaños, disabled y loading. Estado pendiente bloquea interacción manteniendo foco. 
- `CraftTextField`: etiqueta, valor controlado, callback, requerido, descripción y error.
- `CraftSelect`: opciones con identificador estable, label y disabled, selección controlada nullable.
- `CraftDatePicker`: valor controlado ISO YYYY-MM-DD de calendario o null; valor inválido no admitido por el contrato.
- `CraftDialog`: apertura controlada, confirmación y cancelación síncronas; no gestiona aún tareas asíncronas.
- `CraftDataTable<T>`: registros con id de texto único, columnas y comparadores opcionales, selección única controlada, paginación local, estado vacío y ordenación sin mutar el array original. Se requiere al menos una columna.

Los textos auxiliares de la prueba de concepto se ofrecen en español. Se prevé internacionalización mediante un provider y diccionarios; todavía no está implementada por completo.

## Licencias y límites

Metadatos de paquetes directos: React, React DOM, clsx, Tailwind y Vite MIT; React Aria, @internationalized/date, CVA, TypeScript y Playwright Apache-2.0; Lucide ISC (consultar también el archivo LICENSE y avisos de iconos); axe-core MPL-2.0, dependencia de desarrollo. Revisar avisos y licencias transitivas antes de distribución. El diseño visual, valores y nombres de CraftUI son propios, no extraídos de una biblioteca propietaria.

Diseño orientado a accesibilidad desde el inicio: nombres accesibles, foco visible, teclado y estados. Las comprobaciones automatizadas no equivalen a certificación WCAG, ni sustituyen evaluaciones con lectores de pantalla y usuarios.

## Entorno

Node 22.12+ de la rama 22 o Node 24. Node 22 es la primera opción para comprobar en Monterey Intel; macOS Monterey ya está fuera de mantenimiento del proveedor. Verificar localmente en lugar de prometer soporte oficial. No instalar compiladores/navegadores sin comprobar sus requisitos. 

## Layout C.1

Los siete componentes no interactivos componen elementos HTML y CSS, con una API responsive tipada resuelta sin lecturas del viewport en JavaScript. Las media queries son la fuente del cambio visual y los contextos de cuadrícula limitan las posiciones para evitar pistas implícitas. El catálogo y el consumidor de paquetes usan los exports públicos. Ver [layout](LAYOUT.md).

## Acciones C.2

Los cinco componentes de acción comparten variantes, tamaños y el contexto privado de grupos. Los menús usan MenuTrigger, Menu y Popover de React Aria para la interacción y gestión del foco; el componente público recibe datos tipados, no primitivas del motor. El botón dividido compone dos botones independientes. Los estados de carga y las operaciones de negocio pertenecen al consumidor. Ver [acciones](ACTIONS.md).

## Formularios C.3

Los campos de texto, número, radio, checkbox y switch comparten el contrato CraftFieldProps y auxiliares privados de etiqueta, ayuda, error y estados. Las primitivas RAC gestionan interacción, accesibilidad y validación HTML; la API expone valores string, number | null y boolean sin tipos del motor. El texto numérico intermedio queda dentro de React Aria. Los formularios de negocio son responsabilidad del consumidor. Ver [formularios](FORMS.md).

## Campos especializados D.1

CurrencyField y NumberField utilizan una implementación privada común, con Intl y React Aria para la edición y formato numéricos. PasswordField compone TextField y un botón accesorio con estado de visibilidad local. SearchField usa la primitiva homónima de React Aria para Enter, Escape y limpieza conservando foco. No hay conversión de divisas, autenticación, ni peticiones de búsqueda en la biblioteca. Ver [campos especializados](SPECIALIZED-FIELDS.md).

## Selectores D.2

Select y MultiSelect utilizan la primitiva Select con sus modos tipados; ComboBox utiliza la colección de ListBox y el filtrado local de React Aria. Una implementación privada común comparte el listado, opciones y activador con botón de limpieza. Los ids controlados son independientes del texto y el consumidor controla la colección. Se conserva la API de Select de A.1 y se reutiliza el contrato de campos. Ver [selectores](SELECTORS.md).

## Fechas y horas D.3

DatePicker, DateRangePicker y TimeField comparten los segmentos localizados de React Aria y las propiedades de formulario. DatePicker y DateRangePicker comparten el calendario, gestionado por el motor, y el conversor interno de límites. La frontera pública sigue siendo texto ISO sin zona horaria, objetos de dos extremos o null; no se exponen CalendarDate, Time ni Date. La aplicación controla los valores. Ver [fechas y horas](DATES.md).

## Formularios complejos D.4

Slider utiliza las primitivas Slider, SliderTrack, SliderFill y SliderThumb de React Aria, con entrada de tipo range real y contrato controlado de número o tupla de dos números. FileUpload utiliza un input file nativo, no intenta escribir una selección desde el componente React; así conserva los objetos File reales y la validación del navegador. La selección inválida se rechaza atómicamente. CraftForm compone Form de React Aria con restricciones nativas y reglas síncronas de negocio sobre FormData; presenta los errores cruzados en un resumen enfocable para evitar bloquear inconscientemente la corrección de otro campo. No carga archivos ni almacena secretos/datos de negocio. Ver [formularios complejos](COMPLEX-FORMS.md).

## Navegación E.1

CraftLink conserva la semántica de ancla de React Aria y añade protección de contexto para enlaces en nueva pestaña. CraftBreadcrumb compone Breadcrumbs y un landmark nav con separadores decorativos, ancestros enlazables y último elemento no interactivo. CraftTabs utiliza Tabs, TabList, Tab y TabPanel de React Aria; resuelve ids inválidos antes de renderizar, admite selección interna o controlada, activación automática o manual y montaje opcional de paneles inactivos. Se mantiene la independencia del enrutador; la aplicación controla las rutas y contenidos. Ver [navegación](NAVIGATION.md).

## Navegación E.2

CraftMenu y CraftNavigationBar componen CraftLink en listas dentro de landmarks nav. Los grupos del menú usan Button de React Aria como disclosure, no el patrón de menú de acciones: Tab/Shift+Tab recorren los destinos, Enter activa enlaces y Enter/Espacio abren grupos. CraftSidebar reutiliza CraftMenu y gestiona su contracción controlada o interna con aria-expanded/aria-controls. CSS conserva el contenido dentro del ancho disponible y retira contenido oculto de la navegación. No se añade router ni motor de permisos: las rutas, identidades y autorizaciones pertenecen al consumidor. Ver [menús y barras](NAVIGATION-SHELL.md).

## Paginación y pasos E.3

CraftPagination deriva un rango desde totalItems, page (base uno) y pageSize, normaliza valores y acota la ventana numérica independientemente del número de páginas. No solicita datos ni emite cambios de corrección durante el renderizado. Los botones utilizan React Aria; el selector de tamaño es un select HTML nativo. CraftDataTable comparte el cálculo de página y reutiliza el componente compacto, manteniendo su API. CraftStepper utiliza una lista ordenada con aria-current="step", botones de React Aria en modo interactivo, y estados explícitos del consumidor. El consumidor decide las transiciones de negocio, registra errores y renderiza los formularios/paneles, sin acoplar la librería a un router, servicios ni reglas de validación concretas. Ver [paginación y pasos](PAGINATION-STEPPER.md).

## Feedback E.4

CVA comparte las variantes semánticas de Alert, Badge y Toast; no se exponen primitivas del motor. Alert y Toast utilizan los botones de React Aria; Progress usa ProgressBar. Toast se implementa como región no modal de colección controlada, sin API experimental del motor ni singleton. Los temporizadores son locales de cada notificación, pausables por foco, puntero y visibilidad del documento; los anuncios de nuevos ids se realizan en dos regiones vivas persistentes. Se conserva el foco del origen al mostrar; en cierre desde la región se intenta restaurar a otro botón de cierre o al elemento anterior disponible. Las animaciones CSS están namespaced y desactivadas con prefers-reduced-motion. Skeleton es decorativo; el consumidor controla aria-busy y la carga. Ver [feedback](FEEDBACK.md).

## Overlays E.5

CraftDialog, CraftConfirmDialog y CraftDrawer comparten ModalOverlay, Modal y Dialog de React Aria; el consumidor controla open, trabajo pendiente, validación y cierre tras operaciones asíncronas. La confirmación explícita enfoca primero Cancelar. CraftPopover compone DialogTrigger y Popover con una cabecera y un cierre accesible; CraftTooltip compone TooltipTrigger y Tooltip de texto con un único activador enfocable. No se implementa un motor propio de foco ni posicionamiento. Los portales de modales y popovers comparten el nivel 50 para que un selector abierto dentro de un modal quede por encima por orden de montaje; las notificaciones permanecen por debajo. Ver [overlays](OVERLAYS.md).

## Tabla avanzada F.1

CraftDataTable mantiene React Aria Table como motor de interacciones de cuadrícula. La colección local deriva filtro → ordenación → paginación sin mutar rows; los extractores searchText y predicados matches pertenecen al consumidor. La frontera pública de ordenación utiliza CraftTableSort, no SortDescriptor de React Aria. Una clave semántica de consulta, filtros, orden y tamaño reinicia la página si cambian, incluso desde fuera de la tabla. La selección múltiple mantiene ids de toda la colección local, pero entrega al motor únicamente las claves de la página visible; las notificaciones de selección se fusionan con ids de otras páginas, excluyendo filas no seleccionables y ausentes. Los checkboxes usan el slot selection del motor; los menús de fila reutilizan CraftDropdownMenu. Las dependencias de las colecciones dinámicas invalidan la caché al cambiar columnas o callbacks de acciones. No se realizan llamadas remotas ni se mutan registros en la librería. Ver [tabla avanzada](DATA-TABLE.md).

## Tabla remota F.2

La opción remote define una consulta completa controlada, total de coincidencias, estado de solicitud y filtros declarativos. La rama remota del DataTable entrega las filas recibidas directamente a React Aria, sin ejecutar filtros, ordenación o paginación local. Cada interacción emite una consulta indivisible; solo la aplicación decide cómo obtener datos y reconciliar la última página o los ids eliminados. Estados de carga/error ocultan filas antiguas y deshabilitan navegación; los mensajes viven fuera de la región aria-busy. El catálogo demuestra cancelación y asociación entre petición y respuesta por identidad de intento. Ver [contrato remoto](DATA-TABLE-REMOTE.md).

## Colecciones F.3

GridList y Tree de React Aria proporcionan navegación y celdas que admiten botones de acción. Los tipos públicos usan ids string y arrays readonly, sin exponer claves ni el sentinel all de React Aria. Un índice único normaliza los elementos, sus permisos y las ramas; los ids ya visitados cortan referencias repetidas. La selección múltiple del árbol mergea claves visibles con las de descendientes contraídos; la expansión conserva las ramas internas al cerrar sus ancestros. Las operaciones de negocio pertenecen al consumidor. Los estilos están acotados a las clases CraftUI y la sangría es lógica y limitada. Ver [colecciones](COLLECTIONS.md).

## Accesibilidad transversal G.1

El catálogo mantiene la navegación nativa por fragmentos: el enlace de salto permite omitir la navegación lateral; el contenido y las secciones admiten foco programático sin añadir paradas a Tab. El estado hashchange determina aria-current="location" y el orden del índice coincide con el del documento. Los segmentos editables de fecha y hora tienen áreas mínimas de 24 × 24 píxeles CSS, conservando el comportamiento de React Aria. Los separadores literales no se convierten en controles. La auditoría usa axe-core en el navegador existente, sin dependencias nuevas, y comprueba el desbordamiento de la página y límites de overlays. Ver [validación G.1](VALIDATION-G1.md).

## Internacionalización G.2

CraftProvider delimita el contexto propio y el I18nProvider de React Aria sin introducir un elemento DOM ni desmontar hijos al cambiar locale. createCraftI18n normaliza el locale, selecciona un catálogo por lengua primaria y combina sustituciones explícitas; useCraftI18n proporciona mensajes y formateadores Intl tipados. Las API de formularios continúan emitiendo números, fechas ISO, horas ISO e identificadores, no textos formateados. Las etiquetas explícitas del consumidor prevalecen sobre los valores por defecto. Los portales de CraftUI marcan la región con lang. En las tablas las dependencias de las colecciones se invalidan al cambiar el traductor; los errores de archivo rechazados se conservan estructurados para reformularse al cambiar de idioma. La traducción de datos de negocio, ordenación de dominio y rutas sigue siendo responsabilidad de la aplicación. Ver [internacionalización](I18N.md).

## Documentación y preparación del consumidor G.3

La [guía práctica](GETTING-STARTED.md) reúne los patrones públicos y los [ejemplos](EXAMPLES.md) permiten practicar estado controlado y consultas asíncronas sin integrar aún un servicio real. El [plan de H](CRUD-PLAN.md) separa dominio, servicio HTTP y aplicación consumidora; fija el contrato de consulta atómica y las reglas de reconciliación de las escrituras. No se modifica la API ni el runtime de CraftUI en G.3.

## Aplicación consumidora H.1

El workspace @craftui/crud usa exports públicos de React y Theme, sin dependencia directa de React Aria ni del catálogo. La navegación sigue el hash nativo mediante useSyncExternalStore, sin router adicional; la tabla de demostración, el detalle y los borradores no se conectan a un servicio. Las rutas validan ids y escapes, sincronizan el título y enfocan el encabezado en navegación. Las preferencias de tema e idioma se almacenan bajo craftui.crud.*. Los tipos de dominio y CustomerService no dependen de React, y se preparan para un adaptador HTTP en H.2. Ver [guía CRUD](../apps/crud/README.md).

## Lectura HTTP H.2

El servidor Node es dueño de los doce registros ficticios. Vite dev/preview inicia un listener HTTP en 127.0.0.1 con puerto efímero y configura un proxy /api de mismo origen, cerrándolo con el servidor Vite. El build estático no inicia ni contiene el backend. El servicio valida parámetros, filtra antes de ordenar y paginar y responde con totalItems independiente de rows. El adaptador HTTP valida JSON desconocido, no confía en un cast TypeScript. useRequest asocia la respuesta a la identidad del intento y aborta al cambiar o desmontar; la tabla corrige consulta fuera de rango antes de presentar datos. Se distinguen HTTP 404, fallo, carga y vacío. Métodos de escritura devuelven 405 hasta H.3/H.4. Ver [contrato HTTP de lectura](../apps/crud/README.md).


## Escritura HTTP H.3

El backend mantiene una copia independiente de los fixtures por listener. POST asigna el primer id secuencial libre y devuelve 201; PUT sustituye los campos editables sin cambiar el id. Valida el contenido JSON, tamaño, tipos y reglas de negocio, con unicidad de correo normalizado sin distinguir caso; la comprobación de conflicto y la mutación son síncronas juntas. DELETE no se habilita hasta H.4.

CustomerForm comparte controles públicos y valores tipados, usa el nuevo modo optativo application de CraftForm para presentar errores de dominio localizados y permitir corregir los campos sin bloqueo nativo, traduce códigos permitidos y mantiene el borrador ante fallos. El adaptador HTTP valida la respuesta y no muestra mensajes arbitrarios. App mantiene un bloqueo síncrono de escritura que sobrevive a navegación interna, estado pendiente y aviso de éxito independiente de la lectura; al finalizar renueva las consultas. La navegación a listado solo se realiza si sigue activo el formulario que inició el guardado. Si el usuario está en el listado cuando finaliza una escritura, se vuelve a consultar desde la primera página. No se abortan ni reintentan automáticamente escrituras; si el resultado es incierto se indica verificar el listado antes de volver a guardar. No hay persistencia, autenticación, control de versiones ni garantías transaccionales entre peticiones.


## Baja e integración H.4

El servicio implementa DELETE /api/customers/:id con respuesta 204 sin cuerpo, 404 para un registro inexistente y 400 para ids, parámetros o cuerpos no permitidos. La colección mantiene una reserva de ids iniciales y asignados: no se reutilizan durante la sesión. El adaptador CustomerService exige 204 sin intentar leer JSON, no reintenta escrituras y conserva las reglas de error de H.3.

La aplicación abre un CraftConfirmDialog con nombre y correo del registro, Cancelar con foco inicial y confirmación de peligro explícita. El bloqueo síncrono de App es compartido con alta/edición, y el diálogo no se puede descartar mientras espera. La casilla de error simulado permite una respuesta 500 previa a la mutación y una nueva confirmación informada. Si el resultado es incierto, el diálogo se cierra, se avisa y se vuelve a consultar sin repetir DELETE. Si otro consumidor ya lo eliminó (404), se indica que no existe y se reconcilia sin atribuirse el borrado.

El listado usa una revisión de datos como parte de la identidad de la solicitud, sin remontarse: conserva búsqueda, filtros, ordenación, tamaño y página, corrigiendo una página fuera de rango con otra lectura. La selección múltiple utiliza ids controlados durante la visita al listado; se elimina el id de la operación confirmada o incierta (por prudencia), se conservan los demás y se limpia al navegar fuera. La selección no ejecuta bajas masivas. La revisión también actualiza detalle y resumen. Si el borrado proviene del detalle aún activo, se navega al listado; una navegación posterior del usuario no se sobrescribe. El error tras un DELETE confirmado pertenece exclusivamente a la lectura.

H.4 demuestra un CRUD real local con React/TypeScript, no una API de producción ni un consumidor CraftScript ya certificado. El backend sigue siendo volátil, sin autenticación, permisos productivos ni control de versiones; el siguiente paso es la prueba de compatibilidad I.1.


## Interoperabilidad CraftScript I.1

El consumidor de prueba separado examples/craftscript-probe usa el perfil compatible del compilador CraftScript 1.2.0 en el commit fijado, sin nueva dependencia npm, a través de su plugin oficial Vite. La capa de negocio mínima y la interfaz son CSC; Vite solo enlaza y empaqueta los JS ya emitidos con paquetes React y CraftUI. Los imports type desaparecen de la emisión. El checker semántico nativo sigue sin resolver contratos npm; la auditoría externa tsc --noEmit usa copias temporales de las fuentes (solo extensión del enlace local) y no genera la aplicación. La alternativa temporal a JSX es React.createElement; no se cambia el API público ni el servidor H.4. La prueba mantiene el catálogo y el CRUD TypeScript independientes. Ver [guía](../examples/craftscript-probe/README.md).
