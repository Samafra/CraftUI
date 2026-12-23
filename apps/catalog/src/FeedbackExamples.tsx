import {useRef,useState} from "react";
import {CraftAlert,CraftBadge,CraftButton,CraftEmptyState,CraftProgress,CraftSkeleton,CraftSpinner,CraftToast} from "@craftui/react";
import type {CraftToastItem} from "@craftui/react";

export function FeedbackExamples(){
  const [notice,setNotice]=useState(true);
  const [toasts,setToasts]=useState<CraftToastItem[]>([]);
  const [progress,setProgress]=useState(35);
  const [empty,setEmpty]=useState(true);
  const sequence=useRef(0);
  function notify(timed:boolean){
    const id=String(++sequence.current);
    const item:CraftToastItem=timed?{id,title:"Aviso temporal",description:"Se cierra tras 5 segundos sin interacción.",tone:"info",durationMs:5000}
      :{id,title:"Cambios guardados",description:"El expediente de ejemplo se ha actualizado.",tone:"success"};
    setToasts(items=>[...items,item]);
  }
  return <section id="feedback" tabIndex={-1} className="demo-card">
    <h2>Feedback y estados visuales</h2>
    <div className="foundation-group">
      <h3>Avisos y etiquetas</h3>
      <div className="feedback-demo-stack">
        <CraftAlert title="Operación completada" tone="success">Los datos de ejemplo se han guardado.</CraftAlert>
        {notice?<CraftAlert title="Revisión pendiente" tone="warning" onDismiss={()=>setNotice(false)}>Comprueba los datos antes de enviar.</CraftAlert>
          :<CraftButton variant="secondary" onPress={()=>setNotice(true)}>Mostrar aviso de revisión</CraftButton>}
        <CraftAlert title="No se pudo completar la operación" tone="error">Inténtalo de nuevo más tarde.</CraftAlert>
        <CraftAlert title="Información" tone="info">Este catálogo no envía datos a servicios externos.</CraftAlert>
      </div>
      <div className="button-row">
        <CraftBadge tone="success" icon="check">Activo</CraftBadge><CraftBadge tone="warning">Pendiente</CraftBadge>
        <CraftBadge tone="error">Error</CraftBadge><CraftBadge tone="info">En revisión</CraftBadge><CraftBadge>Archivado</CraftBadge>
      </div>
    </div>
    <div className="foundation-group">
      <h3>Notificaciones</h3>
      <div className="button-row">
        <CraftButton onPress={()=>notify(false)}>Mostrar notificación persistente</CraftButton>
        <CraftButton variant="secondary" onPress={()=>notify(true)}>Mostrar notificación temporal</CraftButton>
      </div>
      <CraftToast items={toasts} onDismiss={id=>setToasts(items=>items.filter(item=>item.id!==id))}/>
    </div>
    <div className="foundation-group">
      <h3>Carga y progreso</h3>
      <CraftSpinner label="Cargando expedientes"/>
      <CraftProgress label="Preparación del expediente" value={progress}/>
      <div className="button-row">
        <CraftButton variant="secondary" onPress={()=>setProgress(value=>Math.min(100,value+25))} disabled={progress===100}>Avanzar progreso</CraftButton>
        <CraftButton variant="secondary" onPress={()=>setProgress(0)}>Restablecer progreso</CraftButton>
      </div>
      <CraftProgress label="Sincronización sin duración conocida"/>
      <div className="feedback-skeleton-example" aria-busy="true">
        <CraftSkeleton shape="circle" width={48}/>
        <div><CraftSkeleton lines={3}/><CraftSkeleton shape="block" height={56}/></div>
        <span className="craft-nav-sr-only">Vista previa de carga del expediente</span>
      </div>
    </div>
    <div className="foundation-group">
      <h3>Estado vacío</h3>
      {empty?<CraftEmptyState title="No hay expedientes" description="Crea el primer expediente para comenzar."
        action={<CraftButton onPress={()=>setEmpty(false)}>Crear expediente de ejemplo</CraftButton>}/>
        :<div className="button-row"><CraftBadge tone="success">Expediente creado</CraftBadge><CraftButton variant="secondary" onPress={()=>setEmpty(true)}>Vaciar ejemplo</CraftButton></div>}
    </div>
  </section>;
}
