import {useState} from "react";
import {CraftButton,CraftComboBox,CraftMultiSelect,CraftSelect} from "@craftui/react";
import type {CraftOption} from "@craftui/react";

const priorities:readonly CraftOption[]=[
  {id:"normal",label:"Normal",description:"Tramitación habitual"},
  {id:"urgent",label:"Urgente",description:"Revisión prioritaria"},
  {id:"paused",label:"En pausa",disabled:true},
];
const cities:readonly CraftOption[]=[
  {id:"bcn",label:"Barcelona"},{id:"mad",label:"Madrid"},{id:"mal",label:"Málaga"},
  {id:"val",label:"Valencia",disabled:true},
];
const teams:readonly CraftOption[]=[
  {id:"sales",label:"Ventas"},{id:"support",label:"Soporte"},{id:"admin",label:"Administración"},
  {id:"audit",label:"Auditoría",disabled:true},
];
export function SelectorExamples() {
  const [priority,setPriority]=useState<string|null>(null);
  const [city,setCity]=useState<string|null>(null);
  const [selectedTeams,setSelectedTeams]=useState<string[]>(["sales"]);
  const [message,setMessage]=useState("");
  return <div className="form-examples">
    <h3>Selectores avanzados</h3>
    <form className="form-examples-grid" onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setMessage("Selección guardada (demostración): "+data.get("priority")+" · "+data.get("city")+" · "+data.getAll("teams").join(", "));
    }}>
      <CraftSelect label="Prioridad" name="priority" options={priorities} value={priority} onChange={setPriority}
        required clearable description="Selecciona una prioridad."/>
      <CraftComboBox label="Ciudad de entrega" name="city" options={cities} value={city} onChange={setCity}
        required description="Escribe parte del nombre de la ciudad."/>
      <CraftMultiSelect label="Equipos responsables" name="teams" options={teams} value={selectedTeams}
        onChange={setSelectedTeams} required description="Elige uno o varios equipos."/>
      <div className="form-example-wide"><CraftButton type="submit">Guardar selección</CraftButton></div>
      {message && <p className="feedback form-example-wide" role="status">{message}</p>}
    </form>
  </div>;
}
