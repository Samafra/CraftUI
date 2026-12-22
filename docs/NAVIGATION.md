# Navegación (E.1)

Importa CraftLink, CraftBreadcrumb y CraftTabs de `@craftui/react`. La navegación de esta fase no instala un router ni modifica el historial de la aplicación mediante JavaScript propio. Los enlaces son anclas reales; los tabs representan vistas dentro de una página, no rutas.

## CraftLink

```tsx
<CraftLink href="/clientes">Clientes</CraftLink>
<CraftLink href="#detalle" startIcon="info">Detalle</CraftLink>
<CraftLink href="https://example.com" target="_blank">Documentación</CraftLink>
```

| Propiedad | Comportamiento |
|---|---|
| children | Contenido en línea del enlace |
| href | URL absoluta, relativa o fragmento real |
| target | _self (predeterminado del navegador) o _blank |
| rel | Relación del recurso; al abrir otra pestaña se elimina opener y se añaden noopener y noreferrer |
| download | boolean o nombre de archivo, sujeto a las restricciones del navegador |
| disabled | Deshabilita navegación y foco por Tab; se presenta como enlace no interactivo |
| current | Marca el enlace actual con aria-current="page", sin deshabilitarlo |
| variant | default (color de acento) o quiet (color de texto) |
| startIcon | Icono decorativo opcional |
| newTabLabel | Aviso accesible de una nueva pestaña |
| id, className, aria-label | Identificación, presentación y nombre accesible |

Se preservan la navegación de teclado, la apertura mediante modificadores del navegador y los menús contextuales nativos del enlace habilitado. El icono y texto accesible avisan de la nueva pestaña. No uses un enlace para una operación de negocio (por ejemplo borrar un registro): utiliza CraftButton. El consumidor debe validar destinos de origen no confiable y permisos; CraftLink no es un filtro de URLs.

## CraftBreadcrumb

```tsx
<CraftBreadcrumb label="Ruta del expediente" items={[
  {id:"home",label:"Inicio",href:"/",icon:"home"},
  {id:"clients",label:"Clientes",href:"/clientes"},
  {id:"detail",label:"Ficha de cliente"}
]}/>
```

- items: lista ordenada de CraftBreadcrumbItem, con id de texto único y label, opcionalmente href, disabled e icon.
- label: nombre accesible de la región de navegación.
- id y className: identificación y presentación.

El último elemento representa la página actual y no se puede activar aunque se proporcione href. Un ancestro sin href o marcado disabled tampoco se puede activar. Una lista vacía no genera ninguna región de navegación. Los separadores son decorativos; las rutas extensas se ajustan a varias líneas. No hay menú de desbordamiento ni truncamiento automático.

## CraftTabs

```tsx
const [active,setActive]=useState("general");
<CraftTabs label="Ficha" selectedId={active} onSelectionChange={setActive} items={[
  {id:"general",label:"General",panel:<p>Datos generales</p>},
  {id:"history",label:"Historial",panel:<p>Movimientos</p>},
  {id:"restricted",label:"Restringido",disabled:true,panel:<p>Contenido no disponible</p>}
]}/>
```

| Propiedad | Comportamiento |
|---|---|
| label | Nombre accesible de la lista de pestañas |
| items | CraftTabItem[] de identificadores únicos: id, label, panel (ReactNode), icon y disabled opcionales |
| selectedId | Selección controlada; el consumidor actualiza el id |
| defaultSelectedId | Selección inicial opcional cuando se omite selectedId |
| onSelectionChange | Notifica el id de selección activada por el usuario |
| orientation | horizontal (por defecto) o vertical |
| activation | automatic (por defecto) o manual |
| keepMounted | Conserva montados los paneles inactivos y su estado local, ocultándolos |
| emptyLabel | Texto mostrado si la colección está vacía |
| id, className | Identificación y presentación |

La selección por defecto es la primera habilitada. Si el id solicitado es inválido, desaparece o queda deshabilitado, se muestra la primera habilitada sin emitir callbacks de usuario; sincroniza el id del consumidor cuando cambies la colección. Si todos están deshabilitados, se mantiene un panel existente seleccionado (o el primero), sin permitir navegación. Deshabilitar una pestaña no es un control de autorización sobre su contenido.

En horizontal, Flecha izquierda/derecha recorre las pestañas habilitadas; en vertical, Flecha arriba/abajo. Home/End permite llegar a los extremos y Tab acceder al contenido. En modo automático el foco selecciona; en manual, activa con Enter o Espacio. La lista horizontal puede desplazarse internamente y la vertical pasa encima del contenido en pantallas estrechas manteniendo su orientación semántica.

Por defecto se desmontan los paneles inactivos: si necesitas conservar estado, mantenlo en el consumidor o usa keepMounted. En este último caso el panel está oculto mediante CSS y marcado inert; sin embargo, sus campos siguen en el DOM y pueden participar en la validación/envío de un formulario común. No agrupes campos ocultos requeridos en un formulario sin gestionar esa validación. Para paneles con datos restringidos, no incluyas el contenido en items sin autorización.

No se incluyen pestañas cerrables, arrastrables, con URL asociada ni carga remota automática.

## Catálogo

Navegación: enlaces internos y externo, ruta de expediente, pestañas horizontales de activación automática (incluida una no disponible y una nota que conserva su contenido), y pestañas verticales de activación manual. No hay datos reales de cliente ni conexión con servicios.
