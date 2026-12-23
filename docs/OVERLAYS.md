# Diálogos y paneles superpuestos (E.5)

Usa los exports de `@craftui/react` y los estilos según [CONSUMER.md](CONSUMER.md). Los componentes delegan interacción modal, gestión del foco y posicionamiento a React Aria.

## CraftDialog

El estado `open` es controlado como en A.1. El ejemplo anterior sigue siendo válido:

```tsx
import {useState} from "react";
import {CraftButton, CraftDialog} from "@craftui/react";

export function Example(){
  const [open,setOpen]=useState(false);
  return <>
    <CraftButton onPress={()=>setOpen(true)}>Abrir</CraftButton>
    <CraftDialog open={open} onOpenChange={setOpen} title="Detalle"
      description="Revisa los datos." size="lg" showCloseButton
      onConfirm={()=>console.log("Confirmado")}>
      Contenido del expediente.
    </CraftDialog>
  </>;
}
```

| Propiedad | Tipo | Descripción |
|---|---|---|
| open, onOpenChange | boolean; (open:boolean)=>void | Estado y solicitud de cambio. |
| title, children | string; ReactNode | Nombre accesible y contenido. |
| description | string opcional | Descripción asociada mediante aria-describedby. |
| size | sm, md, lg, xl | md (440 px) por defecto; 340, 680 y 960 px para el resto, limitados al ancho disponible. |
| confirmLabel, cancelLabel | string opcional | Confirmar/Cancelar por defecto. |
| onConfirm | ()=>void opcional | Ejecuta confirmación; si falta no hay botón Confirmar. |
| confirmVariant | CraftButtonVariant opcional | primary por defecto; danger para pasos destructivos. |
| confirmDisabled | boolean opcional | Impide confirmar (por ejemplo, validación pendiente). |
| confirmLoading, loadingLabel | boolean; string opcionales | Solicitud en curso, bloquea confirmación repetida y cierre incorporado. |
| closeOnConfirm | boolean (true) | Si false, el consumidor cierra después de validar o guardar. |
| dismissable | boolean (true) | Permite cerrar pulsando fuera. |
| escapeDismissable | boolean (true) | Permite cerrar con Escape. |
| showCloseButton, closeLabel | boolean; string opcionales | Botón de cierre en cabecera, no se muestra por defecto. |
| footer | ReactNode o (close:()=>void)=>ReactNode | Reemplaza el pie; null lo oculta. La función close respeta confirmLoading. |
| id, className | string opcional | Se aplican al contenido del diálogo. |

El contenido central puede desplazarse, manteniendo cabecera y pie disponibles. Para trabajo asíncrono **no pases una promesa esperando que el componente la gestione**. El componente no espera la promesa ni gestiona errores; usa closeOnConfirm=false, controla confirmLoading y cambia open a false solo tras éxito.

```tsx
const [busy,setBusy] = useState(false);
const [error,setError] = useState("");
async function save() {
  setBusy(true);
  setError("");
  try {
    await service.save(data);
    setOpen(false);
  } catch {
    setError("No se pudieron guardar los cambios.");
  } finally {
    setBusy(false);
  }
}
// Dentro del JSX:
<CraftDialog open={open} onOpenChange={setOpen} title="Editar"
  closeOnConfirm={false} confirmLoading={busy}
  onConfirm={()=>{void save();}}>
  {error && <CraftAlert title={error} tone="error" announce="assertive"/>}
  {/* Campos deshabilitados si corresponde durante el guardado. */}
</CraftDialog>
```

El servicio, datos, estado open y CraftAlert pertenecen a la aplicación. Los campos y acciones personalizadas no quedan automáticamente bloqueados; el consumidor debe respetar busy. Se permite que el consumidor cierre mediante open=false incluso durante confirmLoading. Si ocultas todos los botones de cierre y deshabilitas Escape y clic exterior, proporciona otra vía accesible de cierre.

## CraftConfirmDialog

Comparte las propiedades de CraftDialog excepto footer; children es opcional, description y onConfirm son obligatorios. Utiliza role=alertdialog, enfoca inicialmente Cancelar y no cierra por clic exterior salvo dismissable=true. Escape cancela por defecto. Úsalo para decisiones que requieren confirmación explícita, no para avisos ordinarios.

```tsx
<CraftConfirmDialog open={open} onOpenChange={setOpen}
  title="Eliminar cliente" description="Esta operación eliminará el registro."
  confirmLabel="Eliminar" confirmVariant="danger" onConfirm={removeClient}/>
```

## CraftDrawer

Comparte el contrato de diálogos y añade position: start, end (por defecto), bottom. Es un panel modal (bloquea el fondo), no una barra lateral permanente. Los tamaños laterales limitan el ancho; en ventanas de hasta 600 px el panel lateral usa el ancho disponible hasta 440 px. En posición inferior los tamaños limitan la altura. Admite formularios, selectores y contenido de desplazamiento. Los tokens z de popover y modal son ambos 50 para que los portales anidados se apilen cronológicamente; Toast queda debajo.

```tsx
<CraftDrawer open={open} onOpenChange={setOpen} title="Filtros" position="end"
  confirmLabel="Aplicar" onConfirm={applyFilters}>
  {/* Campos de filtro */}
</CraftDrawer>
```

## CraftPopover

Panel interactivo anclado, con activador incorporado y botón de cierre. El consumidor puede usar estado interno (defaultOpen) o controlado (open y onOpenChange).

```tsx
<CraftPopover label="Información" title="Detalle" placement="bottom-start">
  {close=><CraftButton onPress={close}>Entendido</CraftButton>}
</CraftPopover>
```

| Propiedad | Descripción |
|---|---|
| label, title | Textos obligatorios del activador y panel. |
| children | ReactNode o función que recibe close. |
| open, defaultOpen, onOpenChange | Control de apertura. |
| disabled | Deshabilita activador y cierra el panel. |
| placement | top, bottom, start, end, top-start, top-end, bottom-start o bottom-end. Por defecto bottom-start. El motor adapta posición al viewport. |
| variant, size, icon, iconOnly | Variante, tamaño e icono del botón; si iconOnly la etiqueta permanece accesible. |
| closeLabel, id, className | Etiqueta de cierre, id del botón, clase del panel. |

El popover se cierra con Escape, acción explícita o interacción exterior, y recupera foco en el activador cuando está disponible. Es un diálogo anclado, no un menú de acciones.

## CraftTooltip

```tsx
<CraftTooltip content="Consulta la ayuda del expediente." placement="top">
  <CraftButton startIcon="info">Ayuda</CraftButton>
</CraftTooltip>
```

Recibe un elemento enfocable único (CraftButton, CraftIconButton o CraftLink), content de texto (sin acciones), placement (top por defecto), delay y closeDelay en milisegundos (700 y 100 por defecto), disabled y className. Se muestra por foco o puntero; Escape lo cierra. No envuelvas botones deshabilitados o elementos sin foco, ni utilices el tooltip como única fuente de información esencial en pantallas táctiles. Usa Popover para contenido interactivo. CraftButton y CraftIconButton admiten ahora autoFocus opcional para focos iniciales intencionados.

## Límites

El consumidor controla operaciones de negocio, errores, transiciones de estado y acciones de formulario. La restauración automática de foco depende de que el origen siga disponible. El catálogo demuestra operaciones ficticias, sin servicio real. G.2 localiza los textos internos ([internacionalización](I18N.md)). La certificación CraftScript/Safari/VoiceOver sigue pendiente.
