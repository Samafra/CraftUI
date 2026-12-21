import {useState} from "react";
import {CraftButton,CraftIconButton,CraftButtonGroup,CraftDropdownMenu,CraftSplitButton} from "@craftui/react";
import type {CraftMenuItem} from "@craftui/react";

const customerActions:readonly CraftMenuItem[]=[
  {id:"consultar",label:"Consultar",icon:"search"},
  {id:"duplicar",label:"Duplicar no disponible",disabled:true},
  {id:"exportar",label:"Exportar",icon:"download"},
  {kind:"separator",id:"separador"},
  {id:"eliminar",label:"Eliminar registro de ejemplo",icon:"delete",danger:true},
];
const saveActions:readonly CraftMenuItem[]=[
  {id:"borrador",label:"Guardar borrador"},
  {id:"cerrar",label:"Guardar y cerrar",icon:"check"},
];
export function ActionExamples() {
  const [message,setMessage]=useState("");
  const record=(action:string)=>setMessage(action);
  return <div className="action-examples">
    <h3>Variantes e iconos</h3>
    <div className="button-row">
      <CraftButton variant="outline" startIcon="download" onPress={()=>record("Descarga de ejemplo.")}>Descargar</CraftButton>
      <CraftButton variant="tertiary" endIcon="arrow-right" onPress={()=>record("Información de ejemplo.")}>Más información</CraftButton>
      <CraftIconButton icon="add" label="Crear registro de ejemplo" onPress={()=>record("Crear registro.")}/>
      <CraftIconButton icon="edit" label="Editar registro de ejemplo" variant="secondary" onPress={()=>record("Editar registro.")}/>
      <CraftIconButton icon="delete" label="Borrar registro de ejemplo" variant="danger" disabled/>
    </div>
    <h3>Grupos y menús de acción</h3>
    <div className="button-row">
      <CraftButtonGroup label="Vista de clientes" variant="secondary" connected>
        <CraftButton onPress={()=>record("Vista lista.")}>Vista lista</CraftButton>
        <CraftButton onPress={()=>record("Vista detalle.")}>Vista detalle</CraftButton>
      </CraftButtonGroup>
      <CraftDropdownMenu label="Acciones de cliente" variant="outline" items={customerActions} onAction={id=>record("Acción del menú: "+id)}/>
      <CraftSplitButton label="Guardar registro" menuLabel="Más opciones de guardado" startIcon="check"
        onPress={()=>record("Registro guardado (demostración).")} items={saveActions}
        onAction={id=>record("Opción de guardado: "+id)}/>
    </div>
    <p className="feedback" aria-live="polite">{message}</p>
  </div>;
}
