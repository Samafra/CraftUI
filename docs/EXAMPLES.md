# Ejemplos de consumo de CraftUI

Dos aplicaciones pequeñas, copiables y sin conexión a servicios reales. Usan React y TypeScript/TSX con las API públicas de G.2. El segundo ejemplo representa la lectura asíncrona previa al CRUD; no implementa altas, modificaciones ni bajas remotas.

## Crear una aplicación independiente

Si ya tienes una aplicación React 19.2 y TypeScript, puedes omitir la creación del proyecto y seguir la [guía de instalación de tarballs](CONSUMER.md).

### Empaquetar la biblioteca

En Terminal, desde el repositorio CraftUI actualizado:

```bash
npm ci
npm run build:packages
npm pack -w @craftui/tokens
npm pack -w @craftui/theme
npm pack -w @craftui/icons
npm pack -w @craftui/react
CRAFTUI_DIR="$PWD"
```

No subir los tarballs a Git. Estos paquetes privados tienen versión 0.1.0; no son una publicación de npm. Si se regeneran, instalar el conjunto completo de la misma revisión para evitar mezclar versiones.

### Preparar el proyecto de prueba

En la misma sesión de Terminal, desde una carpeta que no exista todavía:

```bash
cd ..
mkdir craftui-practica
cd craftui-practica
npm init -y
npm pkg set type=module 'scripts.dev=vite' 'scripts.build=tsc --noEmit && vite build'
npm install react@19.2.9 react-dom@19.2.9
npm install -D vite@7.3.8 typescript@5.9.3 @types/react@19.2.18 @types/react-dom@19.2.7
npm install "$CRAFTUI_DIR/craftui-tokens-0.1.0.tgz" \
  "$CRAFTUI_DIR/craftui-theme-0.1.0.tgz" \
  "$CRAFTUI_DIR/craftui-icons-0.1.0.tgz" \
  "$CRAFTUI_DIR/craftui-react-0.1.0.tgz"
mkdir src
```

La instalación inicial requiere acceso a npm. Guarda los siguientes archivos en las rutas indicadas; el proyecto de práctica no modifica CraftUI.

**index.html**

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Práctica CraftUI</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

**tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

**src/main.tsx**

```tsx
import {createRoot} from "react-dom/client";
import {CraftProvider} from "@craftui/react";
import {applyCraftTheme} from "@craftui/theme";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";
import {App} from "./App";

applyCraftTheme("system");
document.body.style.margin = "0";
document.body.style.background = "var(--craft-color-page)";
document.body.style.color = "var(--craft-color-ink)";
document.body.style.fontFamily = "var(--craft-font-family)";
const root = document.getElementById("root");
if (!root) throw new Error("Falta el contenedor root");
createRoot(root).render(
  <CraftProvider locale="es-ES"><App /></CraftProvider>
);
```

Para probar cada ejercicio, crea o reemplaza **src/App.tsx** con el bloque correspondiente. Inicia el servidor con `npm run dev`, abre la URL indicada y ejecuta `npm run build` para comprobar los tipos y crear la compilación de producción. No es necesario instalar React Aria, Tailwind ni CVA directamente.

## Ejemplo 1: formulario y tabla local

Objetivo: entender el estado de React, las propiedades, validación y un alta local. Los nuevos registros solo existen durante la sesión de la página.

**src/App.tsx**

```tsx
import {useRef,useState} from "react";
import {
  CraftContainer,CraftPanel,CraftStack,CraftGrid,CraftGridItem,
  CraftForm,CraftTextField,CraftSelect,CraftButton,CraftDataTable,CraftBadge
} from "@craftui/react";
import type {CraftColumn} from "@craftui/react";

type Customer = {id:string; name:string; status:"active"|"inactive"};
const statusOptions = [
  {id:"active",label:"Activo"},
  {id:"inactive",label:"Inactivo"}
];
const columns:CraftColumn<Customer>[] = [
  {id:"name",label:"Cliente",render:row=>row.name,
    searchText:row=>row.name,compare:(a,b)=>a.name.localeCompare(b.name,"es")},
  {id:"status",label:"Estado",render:row=>
    <CraftBadge tone={row.status==="active"?"success":"neutral"}>
      {row.status==="active"?"Activo":"Inactivo"}
    </CraftBadge>}
];

export function App(){
  const [customers,setCustomers] = useState<Customer[]>([
    {id:"1",name:"Ana García",status:"active"},
    {id:"2",name:"Carlos López",status:"inactive"}
  ]);
  const [name,setName] = useState("");
  const [status,setStatus] = useState<Customer["status"]>("active");
  const nextId = useRef(3);
  const [message,setMessage] = useState("");

  return <CraftContainer as="main" size="lg">
    <h1>Clientes</h1>
    <CraftStack gap={4}>
      <CraftPanel as="section" heading="Alta local">
        <CraftForm label="Nuevo cliente"
          validate={()=>name.trim()?[]:["Introduce un nombre."]}
          onSubmit={()=>{
            const customer:Customer={id:String(nextId.current++),name:name.trim(),status};
            setCustomers(current=>[...current,customer]);
            setMessage("Cliente añadido.");
            setName("");
            setStatus("active");
          }}>
          <CraftGrid columns={{base:1,md:2}}>
            <CraftGridItem>
              <CraftTextField label="Nombre" name="name" required
                value={name} onChange={setName}/>
            </CraftGridItem>
            <CraftGridItem>
              <CraftSelect label="Estado" name="status" required
                value={status} options={statusOptions}
                onChange={value=>{
                  if(value==="active"||value==="inactive")setStatus(value);
                }}/>
            </CraftGridItem>
          </CraftGrid>
          <CraftButton type="submit">Añadir cliente</CraftButton>
        </CraftForm>
        <p role="status">{message}</p>
      </CraftPanel>
      <CraftPanel as="section" heading="Listado">
        <CraftDataTable label="Clientes registrados" rows={customers}
          columns={columns} searchable pageSize={5}
          paginationVariant="numbered"/>
      </CraftPanel>
    </CraftStack>
  </CraftContainer>;
}
```

- El tipo Customer declara las propiedades de un registro. El id se genera solo para esta práctica local.
- setCustomers crea un array nuevo, sin modificar el anterior.
- CraftForm llama a onSubmit cuando pasan la validación nativa y la regla adicional. El nombre se normaliza al guardar.
- CraftDataTable recibe la colección completa y se ocupa de la búsqueda, ordenación y paginación.

Prueba a añadir un nombre, buscarlo y ordenar por Cliente. No hay persistencia ni peticiones de red; recargar restaura los datos originales.

## Ejemplo 2: tabla asíncrona

Objetivo: aprender el contrato remoto con un servicio simulado que devuelve una promesa, no una petición HTTP real. Se introducen latencia cancelable, paginación en el servicio y reintento. Los resultados vacíos son distintos de los errores.

**src/App.tsx**

```tsx
import {useEffect,useState} from "react";
import {CraftContainer,CraftPanel,CraftStack,CraftButton,CraftDataTable} from "@craftui/react";
import type {CraftColumn,CraftRemoteTableQuery,CraftRemoteTableState} from "@craftui/react";

type Customer={id:string;name:string};
type Result={rows:Customer[];totalItems:number};
const records:readonly Customer[]=[
  {id:"1",name:"Ana García"},{id:"2",name:"Carlos López"},
  {id:"3",name:"Laura Martín"},{id:"4",name:"David Ruiz"},
  {id:"5",name:"Marta Vidal"},{id:"6",name:"Bruno Costa"}
];
const columns:CraftColumn<Customer>[]=[
  {id:"name",label:"Cliente",render:row=>row.name,sortable:true}
];
const initial:CraftRemoteTableQuery={
  page:1,pageSize:2,search:"",filters:{},sort:null
};

function wait(signal:AbortSignal){
  return new Promise<void>((resolve,reject)=>{
    if(signal.aborted){reject(signal.reason);return;}
    const cancel=()=>{clearTimeout(timer);reject(signal.reason);};
    const timer=setTimeout(()=>{
      signal.removeEventListener("abort",cancel);
      resolve();
    },300);
    signal.addEventListener("abort",cancel,{once:true});
  });
}

// El servicio conoce el total de coincidencias, no la tabla.
async function list(query:CraftRemoteTableQuery,signal:AbortSignal,fail:boolean):Promise<Result>{
  await wait(signal);
  if(fail)throw new Error("Fallo de ejemplo");
  const search=query.search.trim().toLocaleLowerCase("es");
  const filtered=records.filter(row=>row.name.toLocaleLowerCase("es").includes(search));
  if(query.sort?.columnId==="name"){
    const direction=query.sort.direction==="ascending"?1:-1;
    filtered.sort((a,b)=>direction*a.name.localeCompare(b.name,"es"));
  }
  const start=(query.page-1)*query.pageSize;
  return {rows:filtered.slice(start,start+query.pageSize),totalItems:filtered.length};
}

type Request={query:CraftRemoteTableQuery;fail:boolean};
type Response={request:Request;data?:Result;error?:string};

export function App(){
  const [request,setRequest]=useState<Request>({query:initial,fail:false});
  const [response,setResponse]=useState<Response|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    list(request.query,controller.signal,request.fail).then(data=>{
      if(controller.signal.aborted)return;
      const last=Math.max(1,Math.ceil(data.totalItems/request.query.pageSize));
      if(request.query.page>last){
        setRequest(current=>current===request?
          {...current,query:{...current.query,page:last}}:current);
        return;
      }
      setResponse({request,data});
    },()=>{
      if(!controller.signal.aborted)
        setResponse({request,error:"No se pudieron cargar los clientes."});
    });
    return ()=>controller.abort();
  },[request]);

  // Una respuesta de otra consulta nunca se presenta como actual.
  const current=response?.request===request?response:null;
  const state:CraftRemoteTableState=!current?{status:"loading"}:
    current.data?{status:"ready"}:{status:"error",message:current.error,
      onRetry:()=>setRequest(r=>({...r,fail:false}))};

  return <CraftContainer as="main" size="lg">
    <h1>Consulta de clientes</h1>
    <CraftPanel as="section" heading="Servicio simulado">
      <CraftStack gap={4}>
        <div><CraftButton variant="secondary"
          onPress={()=>setRequest(r=>({...r,fail:true}))}>Simular fallo</CraftButton></div>
        <CraftDataTable label="Clientes del servicio"
          rows={current?.data?.rows??[]} columns={columns}
          searchable pageSizeOptions={[2,4,6]} paginationVariant="numbered"
          remote={{
            query:request.query,totalItems:current?.data?.totalItems??0,
            state,onQueryChange:query=>setRequest({query,fail:false})
          }}/>
      </CraftStack>
    </CraftPanel>
  </CraftContainer>;
}
```

Qué sucede al usar este ejemplo:

1. El montaje inicia una consulta de la primera página.
2. La tabla solicita una consulta nueva por cada cambio de página, tamaño, búsqueda u ordenación.
3. React cancela la petición anterior al cambiar request o desmontar la página.
4. La respuesta se usa únicamente si pertenece a la solicitud efectiva.
5. El servicio devuelve solo la página solicitada y el total previo a paginar.
6. Simular fallo presenta un error y Reintentar crea una petición nueva sin el fallo.
7. Una búsqueda sin coincidencias presenta un estado vacío, no un error.

En una aplicación real la función list se sustituye por un adaptador HTTP que valida el cuerpo de respuesta, comprueba los códigos HTTP y transmite la señal de cancelación a fetch. No usar datos de clientes reales en una demostración. La fase H define ese servicio y añade las escrituras.

## Siguiente paso

Consulta [plan del CRUD](CRUD-PLAN.md). El catálogo contiene además ejemplos ejecutables de navegación, overlays, validación cruzada, tablas avanzadas y colecciones. Estos ejercicios no certifican aún la compilación por CraftScript.
