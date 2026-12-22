import {useEffect,useId,useRef,useState} from "react";
import {CraftButton} from "./Button.js";
import {RequiredMark} from "./fieldParts.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftFileUploadProps extends Omit<CraftFieldProps,"readOnly"> {
  /** Browser file filter; extensions, exact MIME types or MIME wildcards separated by commas. */
  accept?:string;
  multiple?:boolean;
  maxFiles?:number;
  /** Limit per file in bytes. */
  maxFileSize?:number;
  /** Total limit in bytes. */
  maxTotalSize?:number;
  /** Observes the native selection. A rejected selection is cleared atomically. */
  onChange?:(files:readonly File[])=>void;
  clearLabel?:string;
}

function accepts(file:File,accept?:string) {
  const rules=accept?.split(",").map(rule=>rule.trim().toLowerCase()).filter(Boolean)??[];
  const name=file.name.toLowerCase(),mime=file.type.toLowerCase();
  return rules.length===0 || rules.some(rule=>rule.startsWith(".")?name.endsWith(rule):
    rule.endsWith("/*")?mime.startsWith(rule.slice(0,-1)):mime===rule);
}
function validateFiles(files:readonly File[],props:CraftFileUploadProps):string {
  const max=props.multiple?props.maxFiles:1;
  if(max!==undefined && files.length>max) return "Selecciona como máximo "+max+" archivo(s).";
  for(const file of files) {
    if(!accepts(file,props.accept)) return "Tipo de archivo no permitido: "+file.name+".";
    if(props.maxFileSize!==undefined && file.size>props.maxFileSize) return "El archivo supera el tamaño máximo: "+file.name+".";
  }
  if(props.maxTotalSize!==undefined && files.reduce((total,file)=>total+file.size,0)>props.maxTotalSize)
    return "La selección supera el tamaño total permitido.";
  return "";
}

/** Native input owns the FileList: do not fake a file path or set a File[] as its value.
 *  Native form submission then preserves real files, including repeated names. */
export function CraftFileUpload(props:CraftFileUploadProps) {
  const {label,id,name,className,description,error,required,disabled,multiple,accept,onChange,clearLabel="Quitar archivos"}=props;
  const generated=useId(),inputId=id??generated,helpId=useId(),errorId=useId();
  const inputRef=useRef<HTMLInputElement>(null);
  const resetProps=useRef({error,onChange});
  useEffect(()=>{resetProps.current={error,onChange};},[error,onChange]);
  const [files,setFiles]=useState<readonly File[]>([]);
  const [rejected,setRejected]=useState("");
  const [nativeError,setNativeError]=useState("");
  const policyError=validateFiles(files,props);
  const customError=error||rejected||policyError;
  const message=customError||nativeError;
  const describedBy=[description?helpId:undefined,message?errorId:undefined].filter(Boolean).join(" ")||undefined;
  useEffect(()=>{inputRef.current?.setCustomValidity(customError);},[customError]);
  // Browser reset clears the actual FileList. Mirror it only after an uncancelled reset.
  useEffect(()=>{
    const input=inputRef.current,form=input?.form;
    if(!input||!form) return;
    let active=true;
    function reset(event:Event) {
      queueMicrotask(()=>{
        if(!active||event.defaultPrevented) return;
        input!.value="";
        input!.setCustomValidity(resetProps.current.error||"");
        setFiles([]);setRejected("");setNativeError("");resetProps.current.onChange?.([]);
      });
    }
    form.addEventListener("reset",reset);
    return ()=>{active=false;form.removeEventListener("reset",reset);};
  },[]);
  function clear() {
    const input=inputRef.current;
    if(!input) return;
    input.value="";
    input.setCustomValidity(error||"");
    setFiles([]);setRejected("");setNativeError("");onChange?.([]);
    input.focus();
  }
  return <div className={"craft-field craft-file-field"+(className?" "+className:"")}
    data-invalid={message?true:undefined} data-disabled={disabled?true:undefined}>
    <label className="craft-label" htmlFor={inputId}>{label}<RequiredMark required={required}/></label>
    <input ref={inputRef} id={inputId} name={name} type="file" className="craft-control craft-file-input"
      disabled={disabled} required={required} multiple={multiple} accept={accept}
      aria-invalid={message?true:undefined} aria-describedby={describedBy}
      onInvalid={event=>setNativeError(event.currentTarget.validationMessage)}
      onChange={event=>{
        const input=event.currentTarget,selected=Array.from(input.files??[]);
        const issue=validateFiles(selected,props);
        // Reject the whole new selection rather than submitting an invisible subset.
        if(issue) input.value="";
        const valid=issue?[]:selected;
        input.setCustomValidity(error||issue);
        setFiles(valid);setRejected(issue);setNativeError("");onChange?.([...valid]);
      }}/>
    {description && <span id={helpId} className="craft-description">{description}</span>}
    {files.length>0 && <ul className="craft-file-list" aria-label="Archivos seleccionados">
      {files.map((file,index)=><li className="craft-file-item" key={index}><span>{file.name}</span><span>{file.size} B</span></li>)}
    </ul>}
    {(files.length>0||rejected) && <div><CraftButton variant="secondary" size="small" startIcon="close"
      disabled={disabled} onPress={clear}>{clearLabel}</CraftButton></div>}
    {message && <span className="craft-error" id={errorId} role="alert">{message}</span>}
  </div>;
}
