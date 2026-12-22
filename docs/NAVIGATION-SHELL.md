# Menús y barras de navegación (E.2)

Importa desde `@craftui/react` y los CSS de tema y componentes como en la [guía de consumo](CONSUMER.md).

## Ejemplo

```tsx
import {CraftMenu, CraftSidebar, CraftNavigationBar} from "@craftui/react";
import type {CraftNavigationItem, CraftNavigationLinkItem} from "@craftui/react";

const links: CraftNavigationLinkItem[] = [
  {id:"home", label:"Inicio", href:"/", icon:"home"},
  {id:"clients", label:"Clientes", href:"/clientes", icon:"layers"},
  {id:"reports", label:"Informes", href:"/informes"},
  {id:"admin", label:"Administración", href:"/admin", disabled:true}
];
const menu: CraftNavigationItem[] = [
  links[0],
  {kind:"group", id:"management", label:"Gestión", children:links.slice(1,3)},
  links[3]
];

export function Navigation({currentId}: {currentId:string}) {
  return <>
    <CraftNavigationBar label="Principal" items={links} currentId={currentId}/>
    <CraftSidebar label="Lateral" items={menu} currentId={currentId}
      header="Área de trabajo" footer="Mi aplicación" collapsible/>
    <CraftMenu label="Secundario" items={menu} currentId={currentId}/>
  </>;
}
```

Cada href es un destino real. Es responsabilidad de la aplicación servir esas rutas y actualizar currentId al cambiar de página, incluidos Atrás/Adelante. Para fragmentos, observa hashchange; el catálogo muestra un ejemplo. No se instala React Router ni se sustituye el comportamiento nativo de ancla.

## API compartida

| Propiedad | Tipo | Descripción |
|---|---|---|
| label | string | Nombre accesible del landmark de navegación. |
| items | readonly CraftNavigationItem[] (Menu/Sidebar) o readonly CraftNavigationLinkItem[] (NavigationBar) | Colección. |
| currentId | string opcional | Id del enlace actual; aria-current="page". Si no se encuentra o está deshabilitado, no hay selección. |
| id, className | string opcional | Identificación y estilos propios. |

Los ids deben ser únicos en cada colección, incluidos los descendientes. Dos menús en una página pueden representar las mismas rutas.

### Enlace de navegación

`CraftNavigationLinkItem`: id, label, href obligatorios; kind:"link", icon (nombre de CraftIcon), disabled y target ("_self" o "_blank") opcionales. Los enlaces deshabilitados no navegan ni reciben foco por Tab. Los de nueva pestaña incluyen protección noopener/noreferrer y un aviso accesible. No es un control de autorización: el servidor debe aplicar permisos y el consumidor validar URLs no confiables.

### Grupo desplegable

`CraftNavigationGroup`: kind:"group", id, label y children (lista de enlaces) obligatorios; icon, disabled y defaultExpanded opcionales. Se admite un nivel de grupos en Menu y Sidebar. El grupo no navega por sí mismo; Enter o Espacio lo abren o cierran; si una nueva ruta activa pertenece al grupo, se revela automáticamente. Una cabecera deshabilitada impide activar sus hijos incluso si estaba abierta. Los grupos tienen estado interno y no modifican currentId. Una colección vacía no crea un nav.

### Sidebar

Además de las propiedades compartidas:

| Propiedad | Tipo | Descripción |
|---|---|---|
| header, footer | ReactNode opcional | Contenido en la cabecera y el pie. |
| collapsible | boolean (false) | Muestra el botón de contracción. |
| collapsed | boolean opcional | Estado controlado; úsalo con onCollapsedChange. Solo si collapsible es true. |
| defaultCollapsed | boolean (false) | Estado inicial si no se controla collapsed. |
| onCollapsedChange | (collapsed:boolean) => void | Solicitud de cambio por interacción. |
| expandLabel, collapseLabel | string | Textos del botón (Expandir menú / Contraer menú por defecto). |

Al contraer, cabecera, pie y menú quedan ocultos sin desmontarse; el botón permanece accesible. Si la aplicación contrae el sidebar desde fuera mientras un descendiente tiene foco, debe mover el foco al botón u otro destino visible. Es un panel en línea, no un drawer superpuesto; tiene ancho inicial de 240 px, adaptable al contenedor. NavigationBar distribuye los enlaces en varias filas cuando no caben.

## Teclado, accesibilidad y temas

Usa Tab y Shift+Tab para recorrer enlaces y botones, Enter para navegar, y Enter/Espacio para los grupos y contracción. No hay navegación obligatoria por flechas porque no son menús de acciones; para acciones utiliza CraftDropdownMenu (C.2). Cada nav tiene etiqueta accesible; el icono decorativo no sustituye al texto. El destino actual se distingue con borde y peso de texto, además de color. La aplicación decide si mueve foco al contenido principal tras navegación. Los estilos respetan variables de tema y nombres de clase de CraftUI, sin reset global.

La fase E.2 no incluye múltiples niveles de menú, drawer móvil modal, enrutador, persistencia de la contracción, permisos ni traducción integral. El consumidor puede controlar el estado del sidebar y sus etiquetas; su futura integración CraftScript aún no está certificada.
