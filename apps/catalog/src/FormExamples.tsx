import {useState} from "react";
import {CraftButton,CraftTextField,CraftTextArea,CraftNumberField,CraftCheckbox,CraftRadioGroup,CraftSwitch} from "@craftui/react";
import type {CraftRadioOption} from "@craftui/react";

const channels:readonly CraftRadioOption[]=[
  {id:"email",label:"Correo electrónico"},
  {id:"phone",label:"Teléfono"},
  {id:"mail",label:"Correo postal",disabled:true},
];

export function FormExamples() {
  const [email,setEmail]=useState("");
  const [notes,setNotes]=useState("");
  const [quantity,setQuantity]=useState<number|null>(2.5);
  const [channel,setChannel]=useState<string|null>("email");
  const [consent,setConsent]=useState(false);
  const [notifications,setNotifications]=useState(true);
  const [message,setMessage]=useState("");
  return <div className="form-examples">
    <h3>Preferencias del cliente</h3>
    <form className="form-examples-grid" onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      setMessage("Preferencias guardadas (demostración): "+data.get("email")+
        " · Unidades: "+data.get("quantity")+" · "+data.get("channel")+
        " · Consentimiento: "+(data.has("consent")?"sí":"no")+
        " · Avisos: "+(data.has("notifications")?"sí":"no"));
    }}>
      <CraftTextField label="Correo de contacto" name="email" type="email" autoComplete="email" value={email} onChange={setEmail}
        required placeholder="cliente@ejemplo.com" description="Dirección para comunicaciones."/>
      <CraftNumberField label="Unidades" name="quantity" value={quantity} onChange={setQuantity} min={0} max={10}
        step={0.5} formatOptions={{maximumFractionDigits:1}} description="Entre 0 y 10, en pasos de 0,5." required/>
      <CraftTextField label="Código de cliente" value="CL-001" onChange={()=>{}} readOnly/>
      <div className="form-example-wide">
        <CraftTextArea label="Observaciones" name="notes" value={notes} onChange={setNotes} rows={3} maxLength={200}
          description={notes.length+" de 200 caracteres"} placeholder="Añade observaciones del cliente."/>
      </div>
      <CraftRadioGroup label="Canal preferido" name="channel" options={channels} value={channel} onChange={setChannel} required/>
      <div className="form-example-toggles">
        <CraftCheckbox label="Acepto las preferencias de contacto" name="consent" value={consent} onChange={setConsent} required/>
        <CraftSwitch label="Recibir avisos" name="notifications" value={notifications} onChange={setNotifications}
          description="Activa o desactiva los avisos del ejemplo."/>
        <CraftCheckbox label="Preferencias heredadas" value={false} onChange={()=>{}} indeterminate disabled/>
      </div>
      <div className="form-example-wide"><CraftButton type="submit">Guardar preferencias</CraftButton></div>
      {message && <p className="feedback form-example-wide" role="status">{message}</p>}
    </form>
  </div>;
}
