# Paginación y pasos (E.3)

Importa los componentes desde `@craftui/react` y los estilos según la [guía de consumo](CONSUMER.md).

## CraftPagination

El componente representa páginas, no obtiene datos. Su estado es controlado: la aplicación proporciona la página actual, tamaño, total de registros y actualiza esos valores tras cada acción. Puede usarse tanto con listas locales como con respuestas de un servicio paginado.

```tsx
import {useState} from "react";
import {CraftPagination} from "@craftui/react";

const records = Array.from({length: 123}, (_, i) => ({id: i + 1, name: "Expediente " + (i + 1)}));

export function Records() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const visible = records.slice((page - 1) * size, page * size);
  return <>
    <ul>{visible.map(row => <li key={row.id}>{row.name}</li>)}</ul>
    <CraftPagination label="Paginación de expedientes" totalItems={records.length}
      page={page} pageSize={size} onPageChange={setPage}
      pageSizeOptions={[5,10,20]}
      onPageSizeChange={next => {setSize(next);setPage(1);}}/>
  </>;
}
```

| Propiedad | Tipo | Descripción |
|---|---|---|
| totalItems | number | Total de registros, incluido el que no se ha cargado aún. |
| page | number | Página actual, comenzando en 1. |
| pageSize | number | Registros por página. |
| onPageChange | (page:number) => void | Solicitud de página distinta y válida. |
| pageSizeOptions | readonly number[] opcional | Tamaños elegibles; se normalizan opciones duplicadas o inválidas y se incluye el tamaño actual. |
| onPageSizeChange | (size:number) => void opcional | Solicitud de cambio de tamaño. La aplicación decide si reiniciar la página a 1. |
| variant | "numbered" o "compact" | Numérico por defecto; compacto solo incluye anterior, página actual y siguiente. |
| disabled | boolean opcional | Bloquea acciones, por ejemplo durante una petición. |
| label | string opcional | Nombre del landmark de navegación. |
| previousLabel, nextLabel, pageSizeLabel | string opcional | Textos de los controles; valores por defecto en castellano. |
| id, className | string opcional | Identificación y estilos propios. |

El rango mostrado es inclusivo. Para 123 registros con 5 por página, la última página contiene 121–123. Si no existen registros, muestra 0–0 de 0, una página lógica y los controles de navegación deshabilitados. Si la página solicitada queda fuera del intervalo, se representa la más cercana válida, pero el consumidor debe corregir su estado cuando cambie el total. Los números no finitos se normalizan a cero (total) o uno (página y tamaño), y se limitan a enteros seguros. La ventana numérica muestra extremos y páginas próximas con puntos suspensivos decorativos; el número de controles no crece con el total.

Para un servicio asíncrono, el consumidor calcula offset = (page - 1) * pageSize, solicita los registros correspondientes, conserva el total que devuelve el servicio y gestiona carga, errores y respuestas obsoletas. No se implementa este servicio en CraftPagination. El componente funciona de forma independiente de CraftDataTable; la tabla de A.1 conserva su paginación local mediante la variante compacta. No hay doble paginación de registros remotos: utiliza la paginación independiente y renderiza los datos de la página obtenida.

## CraftStepper

Un Stepper muestra estados de un proceso ordenado. No es un conjunto de pestañas ni ejecuta validaciones por sí mismo: la aplicación renderiza el contenido actual y decide avanzar.

```tsx
import {useState} from "react";
import {CraftStepper, CraftButton} from "@craftui/react";
import type {CraftStepItem} from "@craftui/react";

export function Process() {
  const [index, setIndex] = useState(0);
  const steps: CraftStepItem[] = [
    {id:"data", label:"Datos", status:index > 0 ? "complete" : "pending"},
    {id:"review", label:"Revisión", status:index > 1 ? "complete" : "pending"},
    {id:"confirm", label:"Confirmación"}
  ];
  return <>
    <CraftStepper label="Alta" steps={steps} currentId={steps[index].id}
      onStepChange={id => setIndex(steps.findIndex(step => step.id === id))}/>
    <h2>{steps[index].label}</h2>
    <CraftButton disabled={index === steps.length - 1}
      onPress={() => setIndex(index + 1)}>Continuar</CraftButton>
  </>;
}
```

| Propiedad | Tipo | Descripción |
|---|---|---|
| label | string | Nombre accesible de la lista. |
| steps | readonly CraftStepItem[] | Lista ordenada de pasos. |
| currentId | string | Identificador actual. Si no existe, no se marca ningún paso. |
| onStepChange | (id:string) => void opcional | Notificación de solicitud de paso distinto. Si falta, es informativo. |
| navigation | "previous", "all" o "none" | Por defecto previous, permite seleccionar los anteriores; all permite cualquier paso habilitado; none desactiva la interacción. |
| orientation | "horizontal" o "vertical" | Horizontal por defecto; en pantallas estrechas los pasos se apilan. |
| id, className | string opcional | Identificación y estilos propios. |

Cada CraftStepItem incluye id único, label, description opcional, status ("pending", "complete", "error", por defecto pending) y disabled opcional. El paso actual es independiente de status: puede estar pendiente, completado o en error. Los anteriores no se marcan automáticamente como completados. Un paso deshabilitado no solicita cambios. Si falta el id actual, la navegación previous no permite saltos; all sí permite escoger cualquiera habilitado. Una colección vacía no renderiza una lista.

## Teclado, adaptación y límites

Tab/Shift+Tab recorren los controles habilitados; Enter y Espacio activan botones. El indicador utiliza aria-current y texto además del color. La lista se adapta al ancho, ambos componentes respetan el tema activo, y no tienen dependencias adicionales. El contenido del paso, validación de formularios, navegación al completar, llamadas asíncronas y persistencia pertenecen al consumidor. La localización completa y certificación CraftScript/Safari quedan pendientes.
