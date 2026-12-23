import {useState} from "react";
import {CraftButton,CraftConfirmDialog,CraftList,CraftTree} from "@craftui/react";
import type {CraftCollectionItem,CraftTreeNode,CraftMenuItem} from "@craftui/react";

const initialDocuments:readonly CraftCollectionItem[]=[
  {id:"doc-1",label:"Contrato inicial",description:"Documento de alta",icon:"layers"},
  {id:"doc-2",label:"Justificante",description:"Comprobación de identidad",icon:"check-circle"},
  {id:"doc-3",label:"Informe de revisión",description:"Pendiente de firma",icon:"info"},
  {id:"doc-4",label:"Archivo protegido",description:"No disponible para operaciones",icon:"layers",disabled:true},
];
const initialTree:readonly CraftTreeNode[]=[
  {id:"clients",label:"Clientes",icon:"layers",children:[
    {id:"personal",label:"Particulares",children:[
      {id:"active",label:"Activos",description:"Clientes en seguimiento",icon:"check-circle"},
      {id:"inactive",label:"Inactivos"},
    ]},
    {id:"business",label:"Empresas"},
  ]},
  {id:"operations",label:"Operaciones",icon:"layers",children:[
    {id:"open",label:"Pendientes"},{id:"closed",label:"Finalizadas"},
  ]},
  {id:"archive",label:"Archivo restringido",disabled:true,children:[{id:"private",label:"Documentos restringidos"}]},
];
const actions:readonly CraftMenuItem[]=[{id:"view",label:"Ver detalle",icon:"eye"},{id:"remove",label:"Retirar elemento",icon:"delete",danger:true}];
function removeNode(nodes:readonly CraftTreeNode[],id:string):readonly CraftTreeNode[]{
  return nodes.filter(node=>node.id!==id).map(node=>node.children?{...node,children:removeNode(node.children,id)}:node);
}
function subtreeIds(node:CraftTreeNode):string[]{return [node.id,...(node.children??[]).flatMap(subtreeIds)];}
export function CollectionExamples(){
  const [documents,setDocuments]=useState(initialDocuments);
  const [tree,setTree]=useState(initialTree);
  const [selectedDocs,setSelectedDocs]=useState<readonly string[]>([]);
  const [selectedNodes,setSelectedNodes]=useState<readonly string[]>([]);
  const [expanded,setExpanded]=useState<readonly string[]>(["clients"]);
  const [message,setMessage]=useState("");
  const [pending,setPending]=useState<{kind:"list"|"tree";item:CraftTreeNode}|null>(null);
  function act(kind:"list"|"tree",action:string,item:CraftTreeNode){
    if(action==="view")setMessage("Detalle: "+item.label);
    if(action==="remove")setPending({kind,item});
  }
  return <section id="colecciones" tabIndex={-1} className="demo-card">
    <h2>Listas y árboles</h2>
    <p>Selecciona documentos o navega por categorías. Las acciones modifican únicamente los datos ficticios del catálogo.</p>
    <h3>Documentos</h3>
    <CraftList label="Documentos de expediente" items={documents} selectionMode="multiple"
      selectedIds={selectedDocs} onSelectionChange={setSelectedDocs}
      itemActions={()=>actions} onItemAction={(action,item)=>act("list",action,item)}
      onActivate={item=>setMessage("Detalle: "+item.label)}/>
    <p role="status">Documentos seleccionados: {selectedDocs.length}</p>
    <h3>Categorías</h3>
    <CraftTree label="Categorías de clientes" items={tree} selectionMode="multiple" selectedIds={selectedNodes} onSelectionChange={setSelectedNodes}
      expandedIds={expanded} onExpandedChange={setExpanded} itemActions={()=>actions} onItemAction={(action,item)=>act("tree",action,item)}/>
    <p role="status">Categorías seleccionadas: {selectedNodes.length}</p>
    <div className="button-row">
      <CraftButton variant="secondary" onPress={()=>setExpanded(["clients","personal","operations"])}>Expandir categorías</CraftButton>
      <CraftButton variant="secondary" onPress={()=>setExpanded([])}>Contraer categorías</CraftButton>
      <CraftButton variant="secondary" onPress={()=>{setDocuments(initialDocuments);setTree(initialTree);setSelectedDocs([]);setSelectedNodes([]);setExpanded(["clients"]);setMessage("");}}>Restaurar colecciones</CraftButton>
    </div>
    <p role="status">{message}</p>
    <CraftConfirmDialog open={pending!==null} onOpenChange={open=>{if(!open)setPending(null);}} title="Retirar elemento"
      description={"Retirar "+(pending?.item.label??"")+" de los datos ficticios."} confirmLabel="Confirmar retirada" confirmVariant="danger"
      onConfirm={()=>{
        if(!pending)return;
        if(pending.kind==="list"){
          setDocuments(current=>current.filter(item=>item.id!==pending.item.id));
          setSelectedDocs(current=>current.filter(id=>id!==pending.item.id));
        }else{
          const removed=new Set(subtreeIds(pending.item));
          setTree(current=>removeNode(current,pending.item.id));
          setSelectedNodes(current=>current.filter(id=>!removed.has(id)));
          setExpanded(current=>current.filter(id=>!removed.has(id)));
        }
        setMessage("Retirado: "+pending.item.label);
      }}/>
  </section>;
}
