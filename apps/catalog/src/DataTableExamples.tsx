import {useState} from "react";
import {CraftBadge,CraftButton,CraftConfirmDialog,CraftDataTable,CraftDialog,CraftTextField} from "@craftui/react";
import type {CraftColumn,CraftTableFilter,CraftMenuItem} from "@craftui/react";

interface RecordRow {id:string;name:string;amount:number;state:"open"|"closed";}
const initial:readonly RecordRow[]=[
  {id:"EX-001",name:"Álvaro Ruiz",amount:950,state:"open"},
  {id:"EX-002",name:"Beatriz Martín",amount:400,state:"closed"},
  {id:"EX-003",name:"Carmen Vidal",amount:1250,state:"open"},
  {id:"EX-004",name:"Daniel López",amount:750,state:"open"},
  {id:"EX-005",name:"Elena García",amount:320,state:"closed"},
  {id:"EX-006",name:"Félix Costa",amount:620,state:"open"},
  {id:"EX-007",name:"Gloria Pérez",amount:1100,state:"closed"},
  {id:"EX-008",name:"Hugo Torres",amount:540,state:"open"},
];
const columns:readonly CraftColumn<RecordRow>[]=[
  {id:"id",label:"Expediente",render:row=>row.id,searchText:row=>row.id,compare:(a,b)=>a.id.localeCompare(b.id)},
  {id:"name",label:"Titular",render:row=><strong>{row.name}</strong>,searchText:row=>row.name,compare:(a,b)=>a.name.localeCompare(b.name,"es")},
  {id:"amount",label:"Importe",render:row=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(row.amount),compare:(a,b)=>a.amount-b.amount},
  {id:"state",label:"Situación",render:row=><CraftBadge tone={row.state==="open"?"success":"neutral"}>{row.state==="open"?"Abierto":"Cerrado"}</CraftBadge>,
    searchText:row=>row.state==="open"?"Abierto":"Cerrado",compare:(a,b)=>a.state.localeCompare(b.state)},
];
const filters:readonly CraftTableFilter<RecordRow>[]=[
  {id:"state",label:"Situación del expediente",options:[{id:"open",label:"Abierto"},{id:"closed",label:"Cerrado"}],matches:(row,id)=>row.state===id},
];
function actions(row:RecordRow):readonly CraftMenuItem[]{
  return [{id:"edit",label:"Editar titular",icon:"edit",disabled:row.state==="closed"},
    {id:"delete",label:"Eliminar registro",icon:"delete",danger:true,disabled:row.state==="closed"}];
}
export function DataTableExamples(){
  const [rows,setRows]=useState(initial);
  const [selected,setSelected]=useState<readonly string[]>([]);
  const [size,setSize]=useState(3);
  const [editing,setEditing]=useState<RecordRow|null>(null);
  const [deleting,setDeleting]=useState<RecordRow|null>(null);
  const [name,setName]=useState("");
  const [message,setMessage]=useState("");
  return <section id="tabla-avanzada" tabIndex={-1} className="demo-card">
    <h2>Tabla avanzada de expedientes</h2>
    <p>Filtra, ordena y selecciona expedientes de ejemplo. Los cerrados no se pueden seleccionar ni modificar.</p>
    <CraftDataTable label="Expedientes avanzados" rows={rows} columns={columns} searchable searchLabel="Buscar expedientes"
      filters={filters} pageSize={size} pageSizeOptions={[3,5,10]} onPageSizeChange={setSize} paginationVariant="numbered"
      selectionMode="multiple" selectedIds={selected} onSelectedIdsChange={setSelected} isRowSelectable={row=>row.state==="open"}
      rowActions={actions} onRowAction={(action,row)=>{
        if(action==="edit"){setEditing(row);setName(row.name);}
        if(action==="delete") setDeleting(row);
      }}/>
    <div className="button-row">
      <CraftButton variant="secondary" onPress={()=>{setRows(initial);setSelected([]);setMessage("Datos de ejemplo restaurados.");}}>Restaurar expedientes</CraftButton>
    </div>
    <p role="status">{message}</p>
    <CraftDialog open={editing!==null} onOpenChange={open=>{if(!open)setEditing(null);}} title="Editar titular" confirmLabel="Guardar titular"
      confirmDisabled={!name.trim()} onConfirm={()=>{
        if(!editing) return;
        setRows(current=>current.map(row=>row.id===editing.id?{...row,name:name.trim()}:row));
        setMessage("Expediente "+editing.id+" actualizado.");
      }}>
      <CraftTextField label="Titular editado" value={name} onChange={setName}/>
    </CraftDialog>
    <CraftConfirmDialog open={deleting!==null} onOpenChange={open=>{if(!open)setDeleting(null);}} title="Eliminar registro"
      description={"Eliminar el expediente ficticio "+(deleting?.id??"")+". "} confirmLabel="Eliminar registro" confirmVariant="danger"
      onConfirm={()=>{
        if(!deleting) return;
        setRows(current=>current.filter(row=>row.id!==deleting.id));
        setSelected(current=>current.filter(id=>id!==deleting.id));
        setMessage("Expediente "+deleting.id+" eliminado.");
      }}/>
  </section>;
}
