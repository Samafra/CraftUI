# Tabla avanzada local (F.1)

Importa CraftDataTable y sus tipos desde `@craftui/react` y los estilos según [CONSUMER.md](CONSUMER.md). La API original sigue disponible:

```tsx
<CraftDataTable label="Clientes" rows={customers} columns={columns}
  selectedId={selectedId} onSelectionChange={setSelectedId} pageSize={3}/>
```

La tabla recibe los registros locales completos. Cada registro debe tener un id string único y estable; cada columna debe tener un id único. El componente no modifica los registros ni ejecuta operaciones de negocio.

## Ejemplo avanzado

```tsx
import {useState} from "react";
import {CraftDataTable, CraftBadge} from "@craftui/react";
import type {CraftColumn, CraftTableFilter} from "@craftui/react";

type Customer = {id:string; name:string; active:boolean};
const rows: Customer[] = [
  {id:"1",name:"Álvaro",active:true},
  {id:"2",name:"Beatriz",active:false}
];
const columns: CraftColumn<Customer>[] = [
  {id:"name",label:"Cliente",render:r=>r.name,searchText:r=>r.name,
    compare:(a,b)=>a.name.localeCompare(b.name,"es")},
  {id:"active",label:"Estado",
    render:r=><CraftBadge tone={r.active?"success":"neutral"}>{r.active?"Activo":"Inactivo"}</CraftBadge>}
];
const filters:CraftTableFilter<Customer>[] = [
  {id:"state",label:"Estado",options:[{id:"yes",label:"Activos"},{id:"no",label:"Inactivos"}],
    matches:(row,id)=>row.active===(id==="yes")}
];

export function Example(){
  const [selected,setSelected]=useState<readonly string[]>([]);
  const [size,setSize]=useState(3);
  return <CraftDataTable label="Clientes" rows={rows} columns={columns}
    searchable filters={filters}
    selectionMode="multiple" selectedIds={selected} onSelectedIdsChange={setSelected}
    isRowSelectable={row=>row.active}
    rowActions={row=>[{id:"edit",label:"Editar",disabled:!row.active}]}
    onRowAction={(action,row)=>console.log(action,row)}
    pageSize={size} pageSizeOptions={[3,5,10]} onPageSizeChange={setSize}
    paginationVariant="numbered"/>;
}
```

## Columnas, ordenación y búsqueda

Cada CraftColumn incluye id, label y render(row) obligatorios. compare(a,b) permite ordenar esa columna mediante su cabecera. searchText(row) devuelve string, number, null o undefined para participar en la búsqueda; el componente no interpreta JSX ni infiere propiedades del registro.

- searchable: activa el campo si existe al menos una columna con searchText.
- searchLabel: etiqueta del campo (Buscar registros por defecto).
- searchValue y onSearchChange: permiten controlar la consulta desde la aplicación; si searchValue se omite, la consulta es interna. Los espacios separan términos; todos deben aparecer en los textos extraídos de la fila. Se ignoran diferencias de mayúsculas y diacríticos.
- sort: CraftTableSort o null opcional (columnId y direction: ascending/descending). Si se omite, la ordenación es interna. onSortChange notifica cambios de cabecera. Un id sin comparador se ignora al renderizar. No se muta rows, y los empates mantienen el orden de entrada.

## Filtros

Cada CraftTableFilter contiene id único, label, options (ids y etiquetas únicos) y matches(row,optionId). La tabla muestra un selector con la opción implícita de no filtrar y un botón para limpiar ese filtro. Los filtros activos y la búsqueda se combinan con AND antes de ordenar y paginar.

- filters: colección opcional.
- filterValues: mapa opcional de id de filtro a opción o null. Si se omite, el estado es interno. Los valores que no existen en options no filtran.
- onFilterChange(filterId,value): notifica la solicitud de cambio; si se controla filterValues, el consumidor debe actualizar el mapa.
- emptyLabel y filteredEmptyLabel: mensajes opcionales para colección sin registros y búsqueda/filtros sin resultados, respectivamente.

Una colección sin columnas muestra un mensaje en vez de construir una tabla sin cabeceras válidas.

## Selección

| Propiedad | Descripción |
|---|---|
| selectionMode | none, single o multiple. Por defecto conserva la API anterior: single si existe onSelectionChange, none en otro caso. |
| selectedId, onSelectionChange | Selección simple original, id o null. Si se usa la API original es controlada; si se indica explícitamente single y se omite selectedId, es interna. |
| selectedIds, onSelectedIdsChange | Selección múltiple controlada mediante array readonly de ids; si se omite selectedIds, la selección es interna. |
| isRowSelectable | Predicado opcional; una fila no seleccionable no recibe selección, pero sus acciones pueden estar disponibles. |
| rowSelectionLabel | Función opcional que define la etiqueta de cada checkbox; el motor añade el texto de la cabecera de fila. |

En modo múltiple la casilla de cabecera **solo selecciona o deselecciona las filas habilitadas de la página visible**. Se mantiene la selección de otras páginas y de registros ocultos por los filtros; el contador muestra el total de seleccionados válidos de toda la colección local. «Limpiar selección de tabla» elimina toda la selección. Los ids duplicados, ausentes o no seleccionables se excluyen al representar y emitir cambios; el consumidor mantiene actualizada una selección controlada tras altas/bajas o cambios de permisos. La selección interna descarta filas que dejan de estar disponibles sin emitir una acción de usuario.

Las acciones de fila son independientes de la selección. Usa Tab y las flechas de la cuadrícula, Espacio para seleccionar y los controles de checkbox o menú. Controles accesibles y temas respetan las primitivas y tokens del resto de CraftUI.

## Acciones y paginación

rowActions(row) devuelve un listado de CraftMenuItem; onRowAction(actionId,row) recibe el id y registro correspondiente. Ambas propiedades son necesarias para mostrar la columna de acciones. rowActionLabel(row) permite personalizar el nombre accesible. Puedes utilizar separadores, iconos, disabled y danger como en CraftDropdownMenu. El consumidor ejecuta las operaciones (p. ej. abrir CraftDialog, confirmar con CraftConfirmDialog, actualizar rows). El catálogo contiene edición y eliminación ficticias.

pageSize mantiene el valor por defecto de 3; paginationVariant="compact" (por defecto) conserva los controles Anterior/Siguiente. La variante numbered permite saltos. pageSizeOptions y onPageSizeChange se usan conjuntamente para el selector opcional; la aplicación actualiza pageSize. La página local vuelve a 1 al cambiar búsqueda efectiva, filtros, orden o tamaño, y se ajusta al último rango válido si se eliminan registros.

Los arrays y objetos de entrada, incluidas las columnas y filtros, deben actualizarse de manera inmutable. El ancho de la tabla puede requerir desplazamiento horizontal dentro de su contenedor; no se fuerza el ancho de la página.

## Límites de F.1

No se incluye modo de servidor, carga/error remoto, paginación de registros parciales, virtualización, columnas redimensionables ni servicios CRUD reales. F.2 añade un modo independiente para [datos remotos](DATA-TABLE-REMOTE.md). G.2 localiza los textos internos ([internacionalización](I18N.md)). No se ha certificado CraftScript, Safari/VoiceOver ni todas las combinaciones regionales. El catálogo utiliza datos ficticios locales.
