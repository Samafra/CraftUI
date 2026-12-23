# Tabla de datos remotos (F.2)

`CraftDataTable` conserva la API de F.1. Si se proporciona `remote`, recibe **solo los registros de la página consultada** y no vuelve a filtrar, buscar, ordenar ni recortar el array. La aplicación conserva el control del servicio, sus credenciales, reglas de negocio y tratamiento de errores; CraftUI no hace ninguna petición.

## Contrato público

Los tipos se exportan desde `@craftui/react`:

| Tipo/propiedad | Significado |
|---|---|
| CraftRemoteTableQuery | Consulta completa: page (base 1), pageSize (entero positivo), search (texto original), filters (mapa de ids de filtro), sort (CraftTableSort o null). |
| CraftRemoteTableOptions.query | Consulta efectiva controlada por la aplicación. |
| onQueryChange(query) | Solicita una nueva consulta completa en una única llamada por interacción. La aplicación decide actualizarla. |
| totalItems | Número total de coincidencias del servicio antes de paginar; no es rows.length. |
| state | CraftRemoteTableState: ready, loading o error. |
| filters | CraftTableFilterDefinition[]: id, label y options. No requiere predicados locales. |
| loadingLabel, retryLabel | Textos opcionales. |

La propiedad `sortable: true` de una columna habilita ordenación remota sin comparador. Si se omite, la presencia de compare habilita esa cabecera (pero nunca se invoca el comparador en modo remoto). `sortable: false` permite desactivarla. La propiedad `searchable` muestra el buscador incluso si no hay extractores searchText.

En modo remoto, `remote.query` sustituye pageSize, searchValue, filterValues y sort locales; `remote.filters` sustituye filters. No se invocan onSearchChange, onFilterChange, onSortChange u onPageSizeChange locales: todos los cambios pasan por onQueryChange. pageSizeOptions y paginationVariant siguen configurando la presentación. Las propiedades de selección, acciones de fila, etiquetas y columnas conservan su significado.

La aplicación debe actualizar la consulta de forma inmutable y devolver exactamente la página solicitada. Búsqueda, filtro, orden y tamaño solicitan página 1 junto al cambio; los botones de navegación solo cambian page. No se producen callbacks al recibir props, al montar o al normalizar una página para su representación. Si el total disminuye por una operación externa, la aplicación debe ajustar page al último índice válido y repetir la petición antes de presentar la respuesta como ready; la paginación acota sus números como salvaguarda visual, sin cambiar la consulta. Una búsqueda que no encuentra resultados usa página 1, totalItems 0 y rows [].

## Ejemplo mínimo con servicio propio

```tsx
import {useEffect,useState} from "react";
import {CraftDataTable} from "@craftui/react";
import type {CraftColumn,CraftRemoteTableQuery,CraftRemoteTableState} from "@craftui/react";

type Customer={id:string;name:string};
type Result={rows:Customer[];totalItems:number};
const columns:CraftColumn<Customer>[]=[
  {id:"name",label:"Cliente",render:r=>r.name,sortable:true}
];
const initial:CraftRemoteTableQuery={
  page:1,pageSize:10,search:"",filters:{},sort:null
};

// list recibe la consulta completa y una señal de cancelación.
export function Customers({list}:{list:(q:CraftRemoteTableQuery,s:AbortSignal)=>Promise<Result>}){
  const [request,setRequest]=useState({query:initial,attempt:0});
  const [result,setResult]=useState<{
    request:typeof request; data?:Result; error?:string;
  }|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    list(request.query,controller.signal).then(data=>{
      if(controller.signal.aborted)return;
      // Tras un borrado o cambio del total, pedir una página válida.
      const last=Math.max(1,Math.ceil(data.totalItems/request.query.pageSize));
      if(request.query.page>last){
        setRequest(current=>current===request?
          {query:{...current.query,page:last},attempt:current.attempt}:current);
        return;
      }
      setResult({request,data});
    },()=>{
      if(!controller.signal.aborted)setResult({request,error:"No se pudieron cargar los clientes"});
    });
    return ()=>controller.abort();
  },[request,list]);
  const current=result?.request===request?result:null;
  const state:CraftRemoteTableState=!current?{status:"loading"}:
    current.data?{status:"ready"}:{status:"error",message:current.error,
      onRetry:()=>setRequest(r=>({...r,attempt:r.attempt+1}))};
  return <CraftDataTable label="Clientes" rows={current?.data?.rows??[]}
    columns={columns} searchable pageSizeOptions={[10,20,50]} paginationVariant="numbered"
    remote={{
      query:request.query,totalItems:current?.data?.totalItems??result?.data?.totalItems??0,
      state,onQueryChange:query=>setRequest(r=>({...r,query}))
    }}/>;
}
```

Mantén estable la función list (por ejemplo, declarada fuera del componente o mediante useCallback). El objeto request identifica cada intento; ocultar resultados con identidad distinta evita mostrar datos de otra consulta incluso antes de la limpieza de useEffect.

## Estados, selección y acciones

- **loading**: se muestra el mensaje de carga con role=status, la región de la cuadrícula está ocupada (aria-busy) y se ocultan filas anteriores. La paginación queda deshabilitada y el rango se reemplaza por un texto de total pendiente. Se puede modificar búsqueda, filtros y orden durante la petición.
- **error**: se anuncia el mensaje con role=alert; si state.onRetry existe aparece Reintentar, sin inventar ni repetir automáticamente la petición. No se muestran filas anteriores.
- **ready**: muestra las filas entregadas, el total y rango; distingue ausencia de datos y ausencia de coincidencias.
- La selección múltiple por página sigue seleccionando solo las filas habilitadas de la página actual, conservando ids fuera de ella. Los ids no presentes no significan borrados: solo la aplicación puede reconciliar eliminaciones, permisos y cambios de consulta. Los ids no seleccionables de la página conocida se excluyen al representar o emitir; una selección controlada debe mantenerse actualizada externamente. La selección permanece durante carga/error y puede limpiarse. Las acciones de fila solo se muestran para filas ready y reciben el registro real recibido.
- No hay solicitudes HTTP ni dependencia de un cliente de red en la librería. La aplicación decide cancelar, reintentar, aplicar debounce, manejar respuestas en carrera y refrescar tras CRUD.

## Catálogo

「Tabla remota」usa un servicio simulado con latencia, doce expedientes, filtro, búsqueda y ordenación en el servicio, paginación real de su colección, cancelación mediante AbortController y un escenario de fallo reproducible. No necesita red ni contiene datos reales. Es un ejemplo de lectura asíncrona, no un CRUD persistente. El CRUD local de F.1 sigue disponible por separado.
