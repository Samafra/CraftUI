import {useState} from "react";
import {CraftButton,CraftDialog,CraftConfirmDialog,CraftDrawer,CraftPopover,CraftTooltip,CraftSelect,CraftTextField} from "@craftui/react";
import type {CraftDrawerPosition} from "@craftui/react";

export function OverlayExamples(){
  const [dialog,setDialog]=useState(false);
  const [confirm,setConfirm]=useState(false);
  const [drawer,setDrawer]=useState<CraftDrawerPosition|null>(null);
  const [name,setName]=useState("");
  const [priority,setPriority]=useState<string|null>("normal");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  // Simulated asynchronous work; production code handles its own errors.
  async function save(){
    setBusy(true);
    try {
      await new Promise<void>(resolve=>setTimeout(resolve,700));
      setMessage("Expediente actualizado.");
      setDialog(false);
    } finally {setBusy(false);}
  }
  return <section id="overlays" tabIndex={-1} className="demo-card">
    <h2>Diálogos y paneles</h2>
    <div className="foundation-group">
      <h3>Diálogo y confirmación</h3>
      <div className="button-row">
        <CraftButton onPress={()=>setDialog(true)}>Editar expediente</CraftButton>
        <CraftButton variant="danger" onPress={()=>setConfirm(true)}>Eliminar expediente de ejemplo</CraftButton>
      </div>
      <CraftDialog open={dialog} onOpenChange={setDialog} title="Editar expediente" size="lg" showCloseButton
        description="El nombre es obligatorio. La operación es simulada." confirmLabel="Guardar expediente"
        confirmDisabled={!name.trim()} confirmLoading={busy} closeOnConfirm={false} onConfirm={()=>{void save();}}>
        <CraftTextField label="Nombre del expediente" value={name} onChange={setName} disabled={busy}/>
      </CraftDialog>
      <CraftConfirmDialog open={confirm} onOpenChange={setConfirm} title="Eliminar expediente"
        description="Esta acción elimina el expediente ficticio." confirmVariant="danger" confirmLabel="Eliminar definitivamente"
        onConfirm={()=>setMessage("Expediente de ejemplo eliminado.")}/>
    </div>
    <div className="foundation-group">
      <h3>Paneles superpuestos</h3>
      <div className="button-row">
        <CraftButton variant="secondary" onPress={()=>setDrawer("start")}>Abrir panel inicial</CraftButton>
        <CraftButton variant="secondary" onPress={()=>setDrawer("end")}>Abrir panel lateral</CraftButton>
        <CraftButton variant="secondary" onPress={()=>setDrawer("bottom")}>Abrir panel inferior</CraftButton>
      </div>
      <CraftDrawer open={drawer!==null} onOpenChange={open=>{if(!open)setDrawer(null);}} position={drawer??"end"}
        title="Filtros del expediente" showCloseButton closeOnConfirm={true} confirmLabel="Aplicar filtros"
        onConfirm={()=>setMessage("Filtros aplicados.")}>
        <CraftSelect label="Prioridad del expediente" options={[{id:"normal",label:"Normal"},{id:"high",label:"Alta"}]}
          value={priority} onChange={setPriority}/>
        <p>Selecciona una prioridad y aplica el filtro de ejemplo.</p>
      </CraftDrawer>
    </div>
    <div className="foundation-group">
      <h3>Popover y ayuda contextual</h3>
      <div className="button-row">
        <CraftPopover label="Información del expediente" title="Detalle del expediente" variant="secondary" icon="info">
          {close=><><p>El expediente pertenece al catálogo de demostración.</p><CraftButton size="small" onPress={close}>Entendido</CraftButton></>}
        </CraftPopover>
        <CraftTooltip content="Consulta la ayuda del expediente." delay={300}>
          <CraftButton variant="outline" startIcon="info" onPress={()=>setMessage("Ayuda consultada.")}>Ayuda del expediente</CraftButton>
        </CraftTooltip>
      </div>
    </div>
    <p role="status">{message}</p>
  </section>;
}
