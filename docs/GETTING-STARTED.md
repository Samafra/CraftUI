# Guía práctica de CraftUI: de cero a una pantalla empresarial

CraftUI es una biblioteca de componentes de React, no una aplicación completa. Proporciona controles, temas, patrones de navegación y accesibilidad; tu aplicación aporta los datos, las pantallas, las reglas de negocio y las peticiones a servicios.

Esta guía parte de conocimientos básicos de informática y terminal. No presupone experiencia con TypeScript ni CraftScript. Los ejemplos se escriben en TypeScript/TSX; la compilación con CraftScript corresponde a la fase I.

## 1. Ruta de aprendizaje

| Bloque | Objetivo | Material |
|---|---|---|
| 1 | Ejecutar el catálogo y localizar los componentes | Esta guía, apartado 2 |
| 2 | Construir una pantalla con controles y estado | Apartados 3–5; [ejemplo local](EXAMPLES.md#ejemplo-1-formulario-y-tabla-local) |
| 3 | Formulario, validación y presentación adaptable | [Formularios](FORMS.md), [composición](COMPLEX-FORMS.md), [layout](LAYOUT.md) |
| 4 | Listado asíncrono, estados y paginación | [ejemplo asíncrono](EXAMPLES.md#ejemplo-2-tabla-asíncrona), [contrato remoto](DATA-TABLE-REMOTE.md) |
| 5 | Navegación, confirmación y mensajes | [navegación](NAVIGATION-SHELL.md), [overlays](OVERLAYS.md), [feedback](FEEDBACK.md) |
| 6 | Adaptar idioma, región, tema y consumo externo | [i18n](I18N.md), [diseño](DESIGN-SYSTEM.md), [consumo](CONSUMER.md) |

No es necesario memorizar todos los controles. Aprende primero el patrón de propiedades, estado y callbacks; después localiza la familia que necesitas en el índice.

## 2. Ejecutar el catálogo

En Terminal, entra en tu carpeta de proyectos. Si CraftUI ya está descargado:

```bash
cd ~/Projects/CraftUI
git switch develop
git pull --ff-only origin develop
node --version
npm --version
npm ci
npm run dev
```

Ajusta la ruta si tu carpeta tiene otro nombre. En una instalación nueva, usa antes `git clone https://github.com/Samafra/CraftUI.git`. Node debe ser de la serie 22 desde 22.12, o de la serie 24. En macOS Monterey Intel, el proyecto recomienda probar Node 22.x primero. No se garantiza compatibilidad oficial de herramientas recientes con un sistema sin mantenimiento.

Abre la dirección que aparece en Terminal (normalmente http://localhost:5173). No cierres Terminal mientras trabajas. Ctrl+C detiene el servidor. Tras instalar dependencias, no necesitas ejecutar npm ci en cada inicio salvo cambio del lockfile o instalación incompleta.

Explora los botones, formularios, selectores, tablas y temas. La sección Internacionalización contiene una muestra multilingüe; los datos del catálogo son ficticios.

## 3. Conceptos básicos

- **React:** biblioteca que representa una interfaz a partir de datos y componentes.
- **TypeScript:** añade tipos a JavaScript para detectar errores antes de ejecutar la aplicación.
- **TSX:** permite escribir componentes como etiquetas dentro de TypeScript.
- **Componente:** función que devuelve parte de la interfaz. Por ejemplo, CraftButton.
- **Propiedad (prop):** opción que se entrega a un componente, como label o disabled.
- **Estado:** dato que React conserva entre representaciones y cuya modificación actualiza la pantalla.
- **Callback:** función que la aplicación proporciona para reaccionar a una interacción.
- **Servicio:** capa que lee o modifica los datos, habitualmente mediante HTTP. CraftUI no realiza estas llamadas.

Un componente puede ser tan sencillo como un botón. En el repositorio, y en los ejemplos de esta guía, los imports se hacen desde los nombres de paquete, nunca desde carpetas privadas.

`<CraftButton onPress={guardar}>Guardar</CraftButton>` significa: muestra el botón y llama a la función guardar al activarlo. No escribas `onPress={guardar()}`, ya que ejecutaría la función durante la representación.

Una variable que cambia la interfaz se declara habitualmente con `useState`:

```tsx
const [nombre, setNombre] = useState("");
```

nombre es el valor actual; setNombre solicita una actualización. Un campo controlado se conecta mediante `<CraftTextField label="Nombre" value={nombre} onChange={setNombre}/>`. El control no modifica directamente los datos del servicio.

Cuando TypeScript necesita distinguir entre un número y un campo vacío se usa `number | null`: null significa que no hay valor. Los tipos de las opciones y registros ayudan a detectar errores, por ejemplo, confundir el identificador de un cliente con su nombre.

## 4. Estructura de una aplicación

| Capa | Responsabilidad |
|---|---|
| Entrada (main.tsx) | Importar CSS, inicializar tema, renderizar React y CraftProvider |
| Páginas | Componer layout, menú, tablas, formularios y diálogos |
| Estado y lógica | Gestionar selección, consultas, validación y operaciones |
| Servicio | Comunicar con el API, traducir errores técnicos, validar respuestas |
| Modelos | Tipos y valores independientes del idioma y de React |

No introducir peticiones de red en el render de un componente. Utiliza efectos para cargar datos cuando cambia una consulta y callbacks para operaciones iniciadas por el usuario. En la fase H se separarán las capas con más detalle.

[Ejemplos copiables](EXAMPLES.md) explica cómo crear un proyecto React independiente, instalar los cuatro tarballs de CraftUI y ejecutar los dos ejemplos paso a paso. Si prefieres estudiar cómo funciona el catálogo, sus fuentes están en [apps/catalog/src](../apps/catalog/src).

## 5. Elegir el control adecuado

| Necesidad | Componente(s) |
|---|---|
| Estructura adaptable | CraftContainer, CraftGrid, CraftGridItem, CraftStack, CraftSpacer, CraftDivider, CraftPanel |
| Acción simple o contextual | CraftButton, CraftIconButton, CraftButtonGroup, CraftDropdownMenu, CraftSplitButton |
| Texto y edición | CraftTextField, CraftTextArea, CraftNumberField, CraftCurrencyField, CraftPasswordField, CraftSearchField |
| Booleanos y opciones | CraftCheckbox, CraftSwitch, CraftRadioGroup, CraftSelect, CraftComboBox, CraftMultiSelect |
| Fechas y otros campos | CraftDatePicker, CraftDateRangePicker, CraftTimeField, CraftSlider, CraftFileUpload, CraftForm |
| Navegación | CraftLink, CraftBreadcrumb, CraftTabs, CraftMenu, CraftSidebar, CraftNavigationBar |
| Colecciones | CraftDataTable, CraftList, CraftTree, CraftPagination |
| Procesos guiados | CraftStepper |
| Feedback | CraftAlert, CraftBadge, CraftToast, CraftSpinner, CraftProgress, CraftSkeleton, CraftEmptyState |
| Superficies emergentes | CraftDialog, CraftConfirmDialog, CraftDrawer, CraftPopover, CraftTooltip |
| Iconografía | CraftIcon |

### Cómo gestionar los valores

| Campo | Tipo emitido por el callback |
|---|---|
| Texto, contraseña, búsqueda | string |
| Número, moneda | number o null |
| Checkbox, Switch | boolean |
| Radio, Select, ComboBox | string (id) o null |
| MultiSelect | lista de ids string |
| DatePicker | fecha ISO YYYY-MM-DD o null |
| TimeField | hora HH:mm:ss o null |
| DateRangePicker | objeto start/end o null |
| FileUpload | lista de archivos File |

Un selector distingue el dato enviado (id) del texto presentado (label). Un importe no es la cadena formateada en pantalla; la moneda es un código independiente. No conviertas una fecha sin zona a un instante solo para guardarla. Consulta [i18n](I18N.md) para presentar estos datos con Intl.

## 6. Patrones de aplicación empresarial

### Formularios

Asigna siempre un label comprensible; usa description para ayuda, required para obligatoriedad y error para un mensaje explícito. CraftForm compone la validación nativa, una función validate que devuelve una lista de errores cruzados y el callback onSubmit que recibe FormData si las reglas pasan. El servidor debe validar de nuevo; una interfaz deshabilitada no es un control de seguridad.

Usa el estado de React cuando necesites un número o booleano explícito en el servicio, en lugar de depender de una cadena FormData o de la ausencia de una casilla sin marcar.

### Tablas

Para una lista completa en memoria, configura rows, columns, searchText y compare; CraftDataTable busca, ordena y pagina localmente. Para un servicio remoto, entrega únicamente las filas correspondientes a la consulta, las coincidencias totales y remote. No ejecutes una segunda ordenación/paginación local en modo remoto.

Cada registro necesita un id estable y único. Las acciones de edición/borrado reciben el registro real. No uses el índice de una fila como identificador de negocio.

### Acciones asíncronas

Al leer: mostrar carga, sustituir el resultado cuando corresponde a la consulta actual, error con reintento, vacío diferenciado de error. Al escribir: deshabilitar la repetición mientras hay una petición pendiente, cerrar el diálogo solo después del éxito, mantener el borrador si falla y refrescar los datos. CraftDialog admite confirmLoading y closeOnConfirm=false; el autor de la aplicación controla open.

La cancelación de una lectura no significa deshacer un cambio ya aceptado por el servidor. Si una escritura tiene resultado incierto, reconciliar con otra lectura antes de repetirla.

### Accesibilidad y adaptación

Prueba con Tab, Shift+Tab, Enter, Espacio y Escape, y con anchos de 320 y 1280 px. No escondas etiquetas tras iconos sin nombre accesible. Evita ancho fijo global; permite desplazamiento localizado de las tablas anchas. Respeta foco visible y contraste de los temas. La auditoría G.1 es automatizada y no constituye una certificación WCAG.

### Internacionalización y tema

CraftProvider coordina idioma de los mensajes internos y formato regional; los títulos, datos de negocio y textos de error externos requieren sus propias traducciones. Los temas claro, oscuro y sistema se aplican al documento con applyCraftTheme para incluir portales. La aplicación decide si persiste idioma y tema, sin guardar credenciales en el almacenamiento del navegador.

## 7. Diagnóstico rápido

| Síntoma | Qué revisar |
|---|---|
| No se encuentra @craftui/react | Instalar los cuatro paquetes juntos o compilar los workspaces |
| Botones sin estilo | Importar primero CSS del tema y después CSS de componentes |
| El campo no permite escribir | Comprobar value y que onChange actualiza el estado |
| Se envía el texto de una opción en vez del id | No confundir label con value; revisar el modelo |
| Tabla remota con páginas vacías | totalItems es el total filtrado, no el tamaño de rows; verificar page |
| Diálogo se cierra pese a un fallo | Usar closeOnConfirm=false y cerrar explícitamente al guardar |
| Números con separadores diferentes | Revisar locale y formatOptions; no enviar strings localizados |
| Fallo tras actualizar paquetes privados | Volver a empaquetar e instalar los cuatro tarballs de la misma versión/snapshot |
| Vitest supera su límite en un Mac antiguo | Revisar instalación y repetir únicamente el test fallido; conservar todos los tests |

## 8. Ejercicios de consolidación

1. Ejecuta el ejemplo local, añade un cliente y filtra la tabla. Cambia las columnas y adapta el formulario a móvil.
2. En la muestra asíncrona, busca, cambia de página y simula un fallo. Explica la diferencia entre rows y totalItems.
3. En el catálogo prueba confirmaciones, menús y cambio de idioma. Localiza las API relevantes en los manuales de cada familia antes de incorporarlas a tu aplicación.

La siguiente fase construirá una aplicación independiente con las operaciones de alta, consulta, modificación y borrado. Consulta [plan de integración CRUD](CRUD-PLAN.md).
