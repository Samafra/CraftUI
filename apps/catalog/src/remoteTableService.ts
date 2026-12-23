import type {CraftRemoteTableQuery} from "@craftui/react";

export interface RemoteRecord {id:string;name:string;amount:number;state:"open"|"closed";}
export interface RemotePage {rows:readonly RemoteRecord[];totalItems:number;}
const source:readonly RemoteRecord[]=[
  {id:"RM-001",name:"Álvaro Ruiz",amount:950,state:"open"},
  {id:"RM-002",name:"Beatriz Martín",amount:400,state:"closed"},
  {id:"RM-003",name:"Carmen Vidal",amount:1250,state:"open"},
  {id:"RM-004",name:"Daniel López",amount:750,state:"open"},
  {id:"RM-005",name:"Elena García",amount:320,state:"closed"},
  {id:"RM-006",name:"Félix Costa",amount:620,state:"open"},
  {id:"RM-007",name:"Gloria Pérez",amount:1100,state:"closed"},
  {id:"RM-008",name:"Hugo Torres",amount:540,state:"open"},
  {id:"RM-009",name:"Inés Molina",amount:810,state:"open"},
  {id:"RM-010",name:"Jorge Ferrer",amount:150,state:"closed"},
  {id:"RM-011",name:"Lucía Serra",amount:1040,state:"open"},
  {id:"RM-012",name:"Marcos Gil",amount:260,state:"closed"},
];
const normalize=(text:string)=>text.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
/** Simulated server: filtering, sorting and pagination take place here, not in CraftDataTable. */
export function fetchRemotePage(query:CraftRemoteTableQuery,signal:AbortSignal,fail=false):Promise<RemotePage>{
  return new Promise((resolve,reject)=>{
    if(signal.aborted){reject(new DOMException("Consulta cancelada","AbortError"));return;}
    const cancel=()=>{
      clearTimeout(timer);
      reject(new DOMException("Consulta cancelada","AbortError"));
    };
    const timer=setTimeout(()=>{
      signal.removeEventListener("abort",cancel);
      if(fail){reject(new Error("No se pudo consultar el servicio de ejemplo."));return;}
      const words=normalize(query.search).trim().split(/\s+/).filter(Boolean);
      const state=query.filters.state;
      const records=source.filter(row=>(!state||row.state===state)&&words.every(word=>normalize(row.id+" "+row.name).includes(word)));
      const sort=query.sort;
      if(sort){
        records.sort((a,b)=>{
          let result=0;
          if(sort.columnId==="amount") result=a.amount-b.amount;
          else if(sort.columnId==="name") result=a.name.localeCompare(b.name,"es");
          else if(sort.columnId==="id") result=a.id.localeCompare(b.id);
          return result*(sort.direction==="descending"?-1:1);
        });
      }
      const offset=(query.page-1)*query.pageSize;
      resolve({rows:records.slice(offset,offset+query.pageSize),totalItems:records.length});
    },350);
    signal.addEventListener("abort",cancel,{once:true});
  });
}
