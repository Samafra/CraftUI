import {useState} from "react";
import {CraftBreadcrumb,CraftLink,CraftTabs,CraftTextField} from "@craftui/react";
import type {CraftTabItem} from "@craftui/react";

function NotesPanel() {
  const [notes,setNotes]=useState("");
  return <CraftTextField label="Nota de navegación" value={notes} onChange={setNotes} placeholder="Escribe una nota de prueba"/>;
}
export function NavigationExamples() {
  const [active,setActive]=useState("summary");
  const items:readonly CraftTabItem[]=[
    {id:"summary",label:"Resumen",icon:"info",panel:<p>Resumen del expediente de demostración.</p>},
    {id:"blocked",label:"Archivado",disabled:true,panel:<p>Expediente archivado.</p>},
    {id:"notes",label:"Notas",icon:"edit",panel:<NotesPanel/>},
    {id:"history",label:"Historial de movimientos",panel:<p>Todavía no hay movimientos.</p>},
  ];
  return <section id="navegacion" tabIndex={-1} className="demo-card">
    <h2>Navegación</h2>
    <div className="foundation-group">
      <h3>Enlaces</h3>
      <div className="button-row">
        <CraftLink href="#datos" startIcon="layers">Ir a los clientes</CraftLink>
        <CraftLink href="https://github.com/Samafra/CraftUI" target="_blank">Repositorio CraftUI</CraftLink>
        <CraftLink href="#acciones" disabled>Enlace deshabilitado</CraftLink>
      </div>
    </div>
    <div className="foundation-group">
      <h3>Ruta de navegación</h3>
      <CraftBreadcrumb label="Ruta del expediente" items={[
        {id:"root",label:"Inicio",href:"#inicio",icon:"home"},
        {id:"clients",label:"Clientes",href:"#datos"},
        {id:"current",label:"Expediente de cliente"},
      ]}/>
    </div>
    <div className="foundation-group">
      <h3>Pestañas de expediente</h3>
      <CraftTabs label="Expediente" items={items} selectedId={active} onSelectionChange={setActive} keepMounted/>
    </div>
    <div className="foundation-group">
      <h3>Pestañas verticales</h3>
      <CraftTabs label="Configuración de ejemplo" orientation="vertical" activation="manual" items={[
        {id:"general",label:"General",panel:<p>Preferencias generales.</p>},
        {id:"permissions",label:"Permisos",panel:<p>Permisos de demostración.</p>},
        {id:"notifications",label:"Notificaciones",panel:<p>Opciones de notificaciones.</p>},
      ]}/>
    </div>
  </section>;
}
