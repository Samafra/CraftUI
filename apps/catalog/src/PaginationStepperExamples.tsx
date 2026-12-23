import {useState} from "react";
import {CraftButton,CraftPagination,CraftStepper} from "@craftui/react";
import type {CraftStepItem} from "@craftui/react";

const initialSteps=[
  {id:"data",label:"Datos",description:"Identificación del cliente"},
  {id:"review",label:"Revisión",description:"Comprobación de la solicitud"},
  {id:"confirm",label:"Confirmación",description:"Último paso"},
];
export function PaginationStepperExamples(){
  const [page,setPage]=useState(1);
  const [size,setSize]=useState(5);
  const [index,setIndex]=useState(0);
  const [completed,setCompleted]=useState(false);
  const [error,setError]=useState(false);
  const total=123;
  const first=(page-1)*size+1;
  const last=Math.min(page*size,total);
  const steps:CraftStepItem[]=initialSteps.map((step,i)=>({...step,
    status:i===index&&error?"error":i<index||completed?"complete":"pending"}));
  function go(next:number){
    setIndex(next);setCompleted(false);setError(false);
  }
  return <section id="paginacion-pasos" tabIndex={-1} className="demo-card">
    <h2>Paginación y pasos</h2>
    <div className="foundation-group">
      <h3>Listado de expedientes</h3>
      <ul className="pagination-example-records">
        {Array.from({length:last-first+1},(_,i)=><li key={first+i}>Expediente {first+i}</li>)}
      </ul>
      <CraftPagination label="Paginación de expedientes" totalItems={total} page={page} pageSize={size}
        onPageChange={setPage} pageSizeOptions={[5,10,20]} onPageSizeChange={next=>{setSize(next);setPage(1);}}
        previousLabel="Anterior listado" nextLabel="Siguiente listado"/>
    </div>
    <div className="foundation-group">
      <h3>Proceso de alta</h3>
      <CraftStepper label="Pasos del alta" steps={steps} currentId={steps[index].id}
        onStepChange={id=>go(steps.findIndex(step=>step.id===id))}/>
      <div className="stepper-example-panel">
        <h4>{steps[index].label}</h4>
        <p role="status">{completed?"Solicitud finalizada.":error?"Revisa los datos antes de avanzar.":steps[index].description}</p>
        <div className="button-row">
          <CraftButton variant="secondary" disabled={index===0} onPress={()=>go(index-1)}>Paso anterior</CraftButton>
          <CraftButton variant="outline" disabled={completed} onPress={()=>setError(true)}>Simular error</CraftButton>
          <CraftButton disabled={completed||error} onPress={()=>index===steps.length-1?setCompleted(true):go(index+1)}>
            {index===steps.length-1?"Finalizar alta":"Paso siguiente"}
          </CraftButton>
          {error&&<CraftButton variant="secondary" onPress={()=>setError(false)}>Corregir datos</CraftButton>}
          {completed&&<CraftButton variant="secondary" onPress={()=>go(0)}>Reiniciar alta</CraftButton>}
        </div>
      </div>
    </div>
  </section>;
}
