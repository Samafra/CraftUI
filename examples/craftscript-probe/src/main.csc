import {createElement,useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
import {CraftAlert,CraftButton,CraftDataTable,CraftPanel,CraftProvider,CraftSpinner,CraftStack,CraftTextField} from "@craftui/react";
import type {CraftColumn} from "@craftui/react";
import {applyCraftTheme} from "@craftui/theme";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";
import "./probe.css";
import {listCustomers} from "./customers.csc";
import type {Customer,CustomerPage} from "./customers.csc";

const columns:CraftColumn<Customer>[]=[
  {id:"name",label:"Nombre",render:(row:Customer)=>row.name},
  {id:"email",label:"Correo electrónico",render:(row:Customer)=>row.email}
];

// JSX remains unavailable in the pinned compiler. These are native React
// element factory calls emitted directly from CSC, not hand-written JS output.
function App(){
  const [attempt,setAttempt]=useState(0);
  const [page,setPage]=useState<CustomerPage|null>(null);
  const [failure,setFailure]=useState(false);
  const [search,setSearch]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    setPage(null);setFailure(false);
    async function load():Promise<void>{
      try{
        const result=await listCustomers(controller.signal);
        if(!controller.signal.aborted)setPage(result);
      }catch{
        if(!controller.signal.aborted)setFailure(true);
      }
    }
    void load();
    return ()=>controller.abort();
  },[attempt]);
  const rows=page===null?[]:page.rows.filter((row:Customer)=>
    row.name.toLowerCase().includes(search.toLowerCase()));
  return createElement("main",{className:"probe"},
    createElement("h1",null,"CraftScript + React + CraftUI"),
    createElement(CraftPanel,{heading:"Clientes · prueba I.1",children:
      createElement(CraftStack,{gap:3,children:[
        createElement(CraftTextField,{key:"filter",label:"Filtrar filas cargadas",value:search,onChange:(value:string)=>setSearch(value)}),
        createElement(CraftButton,{key:"reload",children:"Recargar",onPress:()=>setAttempt(current=>current+1)}),
        failure?createElement(CraftAlert,{key:"error",title:"No se han podido cargar los clientes.",tone:"error"}):
          page===null?createElement(CraftSpinner,{key:"loading",label:"Cargando clientes"}):
          createElement(CraftDataTable<Customer>,{key:"rows",label:"Clientes",rows,columns}),
        createElement("p",{key:"total"},page===null?"":String(page.totalItems)+" clientes en el servicio")
      ]})})
  );
}

applyCraftTheme("light");
const root=document.getElementById("root");
if(root===null)throw new Error("No se encontró la raíz");
createRoot(root).render(createElement(CraftProvider,{locale:"es-ES",children:createElement(App)}));
