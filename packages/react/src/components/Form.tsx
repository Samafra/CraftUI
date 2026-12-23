import {useCraftI18n} from "../i18n.js";
import {useEffect,useRef,useState} from "react";
import {Form} from "react-aria-components";
import type {ReactNode} from "react";

export interface CraftFormProps {
  children:ReactNode;
  label?:string;
  id?:string;
  className?:string;
  /** Native validation by default; application mode delegates submission validation
   * to the consumer while retaining required/invalid semantics for assistive technology. */
  validationMode?:"native"|"application";
  /** Called after native constraints pass (or on every submit in application mode). Return an empty array if valid. */
  validate?:(data:FormData)=>readonly string[];
  /** A snapshot including real File entries and repeated keys. No network request is performed. */
  onSubmit:(data:FormData)=>void;
  /** Restore controlled values in the consumer when resetting. */
  onReset?:()=>void;
  errorTitle?:string;
}

/** Compose native validation with cross-field rules. Keep cross-field errors at form
 * level so a stale field-level constraint cannot prevent rechecking another field. */
export function CraftForm({children,label,id,className,validate,onSubmit,onReset,errorTitle:customErrorTitle,validationMode="native"}:CraftFormProps) {
  const {t}=useCraftI18n();
  const errorTitle=customErrorTitle??t("formError");
  const [issues,setIssues]=useState<readonly string[]>([]);
  const summary=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(issues.length) summary.current?.focus();},[issues]);
  return <Form id={id} aria-label={label} validationBehavior={validationMode==="native"?"native":"aria"}
    className={"craft-form"+(className?" "+className:"")}
    onSubmit={event=>{
      event.preventDefault();
      const data=new FormData(event.currentTarget);
      const errors=(validate?.(data)??[]).filter(Boolean);
      setIssues(errors);
      if(!errors.length) onSubmit(data);
    }}
    onReset={()=>{setIssues([]);onReset?.();}}>
    {issues.length>0 && <div className="craft-form-summary" role="alert" tabIndex={-1} ref={summary}>
      <strong>{errorTitle}</strong>
      <ul className="craft-form-issues">{issues.map((issue,i)=><li key={i}>{issue}</li>)}</ul>
    </div>}
    {children}
  </Form>;
}
