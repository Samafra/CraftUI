import {useEffect,useState} from "react";
import {CraftBadge,CraftButton,CraftDataTable} from "@craftui/react";
import type {CraftColumn,CraftRemoteTableQuery,CraftRemoteTableState,CraftTableFilterDefinition} from "@craftui/react";
import {fetchRemotePage} from "./remoteTableService";
import type {RemoteRecord,RemotePage} from "./remoteTableService";

const initialQuery:CraftRemoteTableQuery={page:1,pageSize:3,search:"",filters:{},sort:null};
const columns:readonly CraftColumn<RemoteRecord>[]=[
  {id:"id",label:"Expediente",render:row=>row.id,sortable:true},
  {id:"name",label:"Titular",render:row=>row.name,sortable:true},
  {id:"amount",label:"Importe",render:row=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(row.amount),sortable:true},
  {id:"state",label:"Situación",render:row=><CraftBadge tone={row.state==="open"?"success":"neutral"}>{row.state==="open"?"Abierto":"Cerrado"}</CraftBadge>},
];
const filters:readonly CraftTableFilterDefinition[]=[{id:"state",label:"Situación remota",options:[{id:"open",label:"Abierto"},{id:"closed",label:"Cerrado"}]}];
interface Attempt {query:CraftRemoteTableQuery;fail:boolean;}
type Result={attempt:Attempt;data:RemotePage;error?:undefined}|{attempt:Attempt;data?:undefined;error:string};
export function RemoteTableExamples(){
  const [attempt,setAttempt]=useState<Attempt>({query:initialQuery,fail:false});
  const [result,setResult]=useState<Result|null>(null);
  const [selected,setSelected]=useState<readonly string[]>([]);
  useEffect(()=>{
    const controller=new AbortController();
    // Cancel previous requests. The attempt identity additionally prevents stale
    // rows from being displayed before React runs effect cleanup.
    fetchRemotePage(attempt.query,controller.signal,attempt.fail).then(data=>{
      if(!controller.signal.aborted) setResult({attempt,data});
    },error=>{
      if(!controller.signal.aborted) setResult({attempt,error:error instanceof Error?error.message:"Error de consulta"});
    });
    return ()=>controller.abort();
  },[attempt]);
  const current=result?.attempt===attempt?result:null;
  const retry=()=>setAttempt(previous=>({query:previous.query,fail:false}));
  const state:CraftRemoteTableState=!current?{status:"loading"}:current.data?{status:"ready"}:{status:"error",message:current.error,onRetry:retry};
  return <section id="tabla-remota" tabIndex={-1} className="demo-card">
    <h2>Tabla de expedientes remotos</h2>
    <p>Servicio asíncrono simulado: cada consulta devuelve solo una página y el total de coincidencias.</p>
    <CraftDataTable label="Expedientes remotos" columns={columns} rows={current?.data?.rows??[]}
      remote={{query:attempt.query,onQueryChange:query=>setAttempt({query,fail:false}),totalItems:current?.data?.totalItems??result?.data?.totalItems??0,
        state,filters}}
      searchable searchLabel="Buscar expedientes remotos" paginationVariant="numbered" pageSizeOptions={[3,5,10]}
      selectionMode="multiple" selectedIds={selected} onSelectedIdsChange={setSelected} isRowSelectable={row=>row.state==="open"}/>
    <div className="button-row">
      <CraftButton variant="secondary" onPress={()=>setAttempt(previous=>({query:previous.query,fail:true}))}>Simular error remoto</CraftButton>
      <CraftButton variant="secondary" onPress={retry}>Actualizar datos remotos</CraftButton>
    </div>
  </section>;
}
