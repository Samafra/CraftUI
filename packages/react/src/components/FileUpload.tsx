import {useCraftI18n} from "../i18n.js";
import type {CraftI18n,CraftMessageKey} from "../i18n.js";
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
type FileIssue={key:CraftMessageKey;name?:string;count?:number};
function validateFiles(files:readonly File[],props:CraftFileUploadProps):FileIssue|null {
  const max=props.multiple?props.maxFiles:1;
  if(max!==undefined && files.length>max) return {key:"fileCount",count:max};
  for(const file of files) {
    if(!accepts(file,props.accept)) return {key:"fileType",name:file.name};
    if(props.maxFileSize!==undefined && file.size>props.maxFileSize) return {key:"fileSize",name:file.name};
  }
  if(props.maxTotalSize!==undefined && files.reduce((total,file)=>total+file.size,0)>props.maxTotalSize)
    return {key:"fileTotal"};
  return null;
}

function issueMessage(issue:FileIssue|null,i18n:CraftI18n):string {
  return issue?i18n.t(issue.key,{
    ...(issue.name!==undefined?{name:issue.name}:{}),
    ...(issue.count!==undefined?{count:i18n.formatNumber(issue.count)}:{})
  }):"";
}

/** Native input owns the FileList: do not fake a file path or set a File[] as its value.
 *  Native form submission then preserves real files, including repeated names. */
export function CraftFileUpload(props:CraftFileUploadProps) {
  const i18n=useCraftI18n();
  const {t,formatNumber}=i18n;
  const {label,id,name,className,description,error,required,disabled,multiple,accept,onChange,clearLabel=t("removeFiles")}=props;
  const generated=useId(),inputId=id??generated,helpId=useId(),errorId=useId();
  const inputRef=useRef<HTMLInputElement>(null);
  const resetProps=useRef({error,onChange});
  useEffect(()=>{resetProps.current={error,onChange};},[error,onChange]);
  const [files,setFiles]=useState<readonly File[]>([]);
  const [rejected,setRejected]=useState<FileIssue|null>(null);
  const [nativeError,setNativeError]=useState("");
  const policyError=validateFiles(files,props);
  const customError=error||issueMessage(rejected??policyError,i18n);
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
        setFiles([]);setRejected(null);setNativeError("");resetProps.current.onChange?.([]);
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
    setFiles([]);setRejected(null);setNativeError("");onChange?.([]);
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
        input.setCustomValidity(error||issueMessage(issue,i18n));
        setFiles(valid);setRejected(issue);setNativeError("");onChange?.([...valid]);
      }}/>
    {description && <span id={helpId} className="craft-description">{description}</span>}
    {files.length>0 && <ul className="craft-file-list" aria-label={t("selectedFiles")}>
      {files.map((file,index)=><li className="craft-file-item" key={index}><span>{file.name}</span><span>{formatNumber(file.size)} B</span></li>)}
    </ul>}
    {(files.length>0||rejected) && <div><CraftButton variant="secondary" size="small" startIcon="close"
      disabled={disabled} onPress={clear}>{clearLabel}</CraftButton></div>}
    {message && <span className="craft-error" id={errorId} role="alert">{message}</span>}
  </div>;
}
