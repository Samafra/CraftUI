import {useCraftI18n} from "../i18n.js";
import {Button} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {ReactNode} from "react";

export interface CraftStepItem {
  id:string;
  label:string;
  description?:string;
  /** Completion and error are application-defined; previous steps are not automatically complete. */
  status?:"pending"|"complete"|"error";
  disabled?:boolean;
}
export interface CraftStepperProps {
  label:string;
  steps:readonly CraftStepItem[];
  currentId:string;
  onStepChange?:(id:string)=>void;
  /** Previous permits revisiting earlier steps; all permits non-linear navigation. */
  navigation?:"previous"|"all"|"none";
  orientation?:"horizontal"|"vertical";
  id?:string;
  className?:string;
}

function StepContent({step,index,current}:{step:CraftStepItem;index:number;current:boolean}) {
  const {t,formatNumber:n}=useCraftI18n();
  const status=step.status??"pending";
  const marker:ReactNode=status==="complete"?<CraftIcon name="check" size={18}/>:status==="error"?<CraftIcon name="warning" size={18}/>:n(index+1);
  return <>
    <span className="craft-step-marker" aria-hidden="true">{marker}</span>
    <span className="craft-step-copy">
      <span className="craft-step-label"><span className="craft-nav-sr-only">{t("step",{step:n(index+1)})}</span>{step.label}</span>
      {step.description&&<span className="craft-step-description">{step.description}</span>}
      <span className="craft-step-status">{[current?t("current"):null,t(status),step.disabled?t("unavailable"):null].filter(Boolean).join(" · ")}</span>
    </span>
  </>;
}

/** An ordered process, not tabs: the consumer renders the current form/content and validates progression. */
export function CraftStepper({label,steps,currentId,onStepChange,navigation="previous",orientation="horizontal",id,className}:CraftStepperProps) {
  const active=steps.findIndex(step=>step.id===currentId);
  const interactive=Boolean(onStepChange)&&navigation!=="none";
  if(!steps.length) return null;
  return <ol id={id} role="list" aria-label={label} data-orientation={orientation}
    className={"craft-stepper"+(className?" "+className:"")}>
    {steps.map((step,index)=>{
      const current=index===active;
      const allowed=!step.disabled&&(current||navigation==="all"||(active>=0&&index<active));
      return <li key={step.id} className="craft-step" data-status={step.status??"pending"} data-current={current?"true":undefined}>
        {interactive?<Button className="craft-step-control" aria-current={current?"step":undefined}
          isDisabled={!allowed} onPress={()=>{if(allowed&&!current) onStepChange?.(step.id);}}>
          <StepContent step={step} index={index} current={current}/>
        </Button>:<div className="craft-step-control" aria-current={current?"step":undefined}>
          <StepContent step={step} index={index} current={current}/>
        </div>}
      </li>;
    })}
  </ol>;
}
