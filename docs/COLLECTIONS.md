# Listas y árboles (F.3)

`CraftList` y `CraftTree` son componentes de colecciones locales de `@craftui/react`. La aplicación conserva los datos y decide qué hacer cuando se selecciona, activa o ejecuta una acción sobre un elemento. No realizan peticiones, no mutan las colecciones y no requieren un router.

## Ejemplo

```tsx
import {useState} from "react";
import {CraftList,CraftTree} from "@craftui/react";
import type {CraftCollectionItem,CraftTreeNode} from "@craftui/react";

const initial:readonly CraftCollectionItem[]=[
  {id:"a",label:"Contrato",description:"Pendiente de firma",icon:"layers"},
  {id:"b",label:"Justificante",icon:"check-circle"},
  {id:"c",label:"Archivo protegido",disabled:true}
];
const nodes:readonly CraftTreeNode[]=[
  {id:"clients",label:"Clientes",children:[
    {id:"personal",label:"Particulares"},
    {id:"business",label:"Empresas"}
  ]}
];

export function Example(){
  const [documents,setDocuments]=useState(initial);
  const [selected,setSelected]=useState<readonly string[]>([]);
  const [expanded,setExpanded]=useState<readonly string[]>(["clients"]);
  return <>
    <CraftList label="Documentos" items={documents} selectionMode="multiple"
      selectedIds={selected} onSelectionChange={setSelected}
      itemActions={()=>[{id:"remove",label:"Retirar",danger:true}]}
      onItemAction={(action,item)=>{
        // La aplicación decide si necesita una confirmación o llamada a un servicio.
        if(action==="remove"){
          setDocuments(previous=>previous.filter(value=>value.id!==item.id));
          setSelected(previous=>previous.filter(id=>id!==item.id));
        }
      }}/>
    <CraftTree label="Categorías" items={nodes} selectionMode="single"
      expandedIds={expanded} onExpandedChange={setExpanded}/>
  </>;
}
```

## API compartida

| Propiedad | Significado |
|---|---|
| items | Array readonly de elementos con id string estable y único, label, description?, icon? y disabled?. Admite subtipos con datos de negocio. |
| label | Nombre accesible de la colección. |
| selectionMode | none (por defecto), single o multiple. |
| selectedIds / defaultSelectedIds | Array controlado o inicial de selección. En modo single se usa el primer id válido; en none no hay selección. |
| onSelectionChange(ids) | Notifica la nueva selección tras una interacción; no emite al cargar, eliminar o deshabilitar elementos desde props. |
| onActivate(item) | Acción principal del elemento mediante Enter o interacción de fila cuando está disponible (sin selección activa en modo toggle); con selección activa se prioriza seleccionar, sin afectar al menú explícito. |
| itemActions(item) / onItemAction(actionId,item) | Acciones de menú por elemento (CraftMenuItem, incluyendo icono, disabled, danger y separadores). Ambas propiedades son necesarias para mostrar el menú. |
| renderItem(item) | Contenido visual personalizado no interactivo; label sigue siendo el texto para navegación y búsqueda incremental. |
| emptyLabel | Texto para colección vacía. |
| id, className | Personalización de la raíz. |

La selección se normaliza contra ids válidos y habilitados y se deduplica. El estado interno elimina ids que dejan de existir o estar habilitados; en modo controlado, la aplicación mantiene el array actualizado. Las acciones reciben el registro original (incluidos campos de subtipos genéricos), independientemente de la selección. Los elementos con id vacío o repetido se omiten (primera aparición); es una salvaguarda, no una alternativa a proporcionar ids únicos.

## Árbol

`CraftTreeNode` amplía el elemento con children opcional (array readonly de nodos). La API admite tipos recursivos propios mediante el parámetro genérico. Los ids deben ser únicos globalmente, no únicamente entre hermanos. La colección debe proporcionarse como árbol acíclico; las referencias repetidas y los ciclos se cortan al encontrar un id visitado. Una rama deshabilitada bloquea también sus descendientes; no se puede expandir ni ejecutar sus acciones.

- expandedIds: ids de ramas expandidas, controlados por la aplicación.
- defaultExpandedIds: expansión inicial si no se controla.
- onExpandedChange(ids): notifica la expansión solicitada.
- Solo ramas existentes, habilitadas y con hijos son expandibles. La expansión de descendientes se recuerda al contraer un ancestro. Al eliminar una rama se descarta estado interno inválido.
- La selección múltiple conserva ids de descendientes contraídos, incluso al seleccionar otro nodo visible. Volver a expandir muestra las selecciones existentes. En selección simple, seleccionar otro nodo sustituye al anterior. La selección de todos mediante teclado afecta a elementos visibles y habilitados, conservando los ids ocultos que ya estaban seleccionados. No hay selección en cascada de descendientes; seleccionar una rama solo selecciona su propio id.

## Interacción y presentación

CraftList utiliza GridList (role=grid) y CraftTree utiliza Tree (role=treegrid) de React Aria en lugar de insertar botones en opciones listbox. Esto permite selección accesible y controles interactivos en cada fila. Tab entra/sale de la colección; flechas arriba/abajo recorren filas; Espacio selecciona, Enter activa si se define la acción principal y no hay selección activa, y las teclas de navegación horizontal permiten expandir, contraer o moverse al padre del árbol. Los controles de menú y las casillas también son operables con puntero/teclado. Los estados de foco, selección, deshabilitado y sangrado utilizan los tokens de CraftUI; la sangría visual está acotada para evitar desbordamiento en niveles profundos.

El catálogo «Listas y árboles» muestra documentos y categorías ficticias. Los menús permiten ver detalles o retirar elementos con confirmación; al retirar una rama se eliminan sus ids de selección y expansión. Restaurar colecciones recupera los ejemplos.

No incluye drag and drop, virtualización, carga perezosa de nodos, selección jerárquica en cascada ni servicios persistentes. Se han dejado fuera de F.3 para mantener una API pequeña y la compatibilidad con el resto de la biblioteca.
