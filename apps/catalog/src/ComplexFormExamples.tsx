import {useState} from "react";
import {CraftButton,CraftCheckbox,CraftFileUpload,CraftForm,CraftSlider,CraftTextField} from "@craftui/react";
import type {CraftSliderRange} from "@craftui/react";

export function ComplexFormExamples() {
  const [title,setTitle]=useState("");
  const [priority,setPriority]=useState(40);
  const [budget,setBudget]=useState<CraftSliderRange>([20,80]);
  const [consent,setConsent]=useState(false);
  const [message,setMessage]=useState("");
  return <div className="form-examples">
    <h3>Solicitud con adjuntos</h3>
    <CraftForm label="Solicitud con adjuntos" className="form-examples-grid"
      validate={data=>{
        const issues:string[]=[];
        if(String(data.get("requestTitle")).trim().length<3) issues.push("El asunto debe tener al menos tres caracteres útiles.");
        if(Number(data.get("requestPriority"))>Number(data.get("requestBudget.max"))) issues.push("La prioridad no puede superar el máximo del intervalo.");
        return issues;
      }}
      onReset={()=>{setTitle("");setPriority(40);setBudget([20,80]);setConsent(false);setMessage("");}}
      onSubmit={data=>{
        const attachments=data.getAll("attachments").filter((entry):entry is File=>entry instanceof File&&entry.name!=="");
        setMessage("Solicitud preparada (demostración): "+data.get("requestTitle")+" · Prioridad "+data.get("requestPriority")+
          " · Intervalo "+data.get("requestBudget.min")+"–"+data.get("requestBudget.max")+" · Archivos: "+attachments.map(file=>file.name).join(", "));
      }}>
      <CraftTextField label="Asunto" name="requestTitle" value={title} onChange={setTitle} required/>
      <CraftSlider label="Prioridad de solicitud" name="requestPriority" value={priority} onChange={setPriority} step={10}
        description="De 0 a 100, en pasos de 10."/>
      <CraftSlider label="Intervalo de planificación" range name="requestBudget" value={budget} onChange={setBudget} step={10}
        description="Elige un mínimo y un máximo."/>
      <div className="form-example-wide"><CraftFileUpload label="Adjuntos de solicitud" name="attachments"
        multiple accept=".txt,.pdf" maxFiles={2} maxFileSize={1024*1024} maxTotalSize={2*1024*1024}
        required description="Hasta dos archivos TXT o PDF, un máximo de 1 MiB por archivo."/></div>
      <div className="form-example-wide"><CraftCheckbox label="Confirmo los datos de solicitud" name="requestConsent"
        value={consent} onChange={setConsent} required/></div>
      <div className="button-row form-example-wide"><CraftButton type="submit">Preparar solicitud</CraftButton>
        <CraftButton type="reset" variant="secondary">Restablecer solicitud</CraftButton></div>
      {message && <p className="feedback form-example-wide" role="status">{message}</p>}
    </CraftForm>
  </div>;
}
