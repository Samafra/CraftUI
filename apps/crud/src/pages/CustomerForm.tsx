import {useEffect,useRef,useState} from "react";
import {CraftAlert,CraftButton,CraftCheckbox,CraftCurrencyField,CraftDatePicker,CraftForm,CraftGrid,
  CraftGridItem,CraftPanel,CraftSelect,CraftStack,CraftTextField} from "@craftui/react";
import type {AppCopy} from "../app/copy";
import {paths} from "../app/routes";
import {emptyCustomer,normalizeCustomer,validateCustomer} from "../domain/customer";
import type {Customer,CustomerFieldErrors,CustomerInput} from "../domain/customer";
import {CustomerHttpError} from "../services/httpCustomerReader";

export type SaveCustomer=(input:CustomerInput,id:string|undefined,simulate:boolean,isCurrent:()=>boolean)=>Promise<void>;
/** A single controlled form for both operations. Drafts are domain values, not localized
 * FormData strings. Keep them unchanged on validation, conflict or transport failure. */
export function CustomerForm({copy,customer,pending,save}:{copy:AppCopy;customer?:Customer;pending:boolean;save:SaveCustomer}){
  const [draft,setDraft]=useState<CustomerInput>(()=>customer?{
    name:customer.name,email:customer.email,status:customer.status,
    registrationDate:customer.registrationDate,creditLimit:customer.creditLimit
  }:{...emptyCustomer});
  const [errors,setErrors]=useState<CustomerFieldErrors>({});
  const [failure,setFailure]=useState<"fields"|"unknown"|null>(null);
  const [simulate,setSimulate]=useState(false);
  const active=useRef(true);
  const submitting=useRef(false);
  const hash=useRef(window.location.hash);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  const isCurrent=()=>active.current&&window.location.hash===hash.current;
  function set<K extends keyof CustomerInput>(key:K,value:CustomerInput[K]){
    setDraft(current=>({...current,[key]:value}));
    setErrors(current=>{const next={...current};delete next[key];return next;});
    setFailure(current=>current==="fields"?null:current);
  }
  function message(key:keyof CustomerInput){
    const code=errors[key];
    return code&&Object.hasOwn(copy,code)?copy[code as keyof AppCopy]:undefined;
  }
  async function submit(){
    if(pending||submitting.current)return;
    const input=normalizeCustomer(draft),issues=validateCustomer(input);
    setErrors(issues);
    if(Object.keys(issues).length){setFailure("fields");return;}
    submitting.current=true;setFailure(null);
    const simulateAttempt=simulate;setSimulate(false);
    try{await save(input,customer?.id,simulateAttempt,isCurrent);}
    catch(error){
      if(!isCurrent())return;
      const fields=error instanceof CustomerHttpError?error.fieldErrors:{};
      setErrors(fields);
      setFailure(Object.keys(fields).length?"fields":"unknown");
    }finally{submitting.current=false;}
  }
  return <CraftStack gap={4}>
    {failure&&<CraftAlert title={failure==="fields"?copy.fixFields:copy.saveError} tone="error" announce="assertive">
      {failure==="unknown"?copy.checkBeforeRetry:undefined}
    </CraftAlert>}
    <CraftPanel as={customer?"section":"div"} heading={customer?.name}>
      <CraftForm validationMode="application" label={customer?copy.edit:copy.new} onSubmit={()=>void submit()}>
        <CraftGrid columns={{base:1,md:2}}>
          <CraftGridItem><CraftTextField name="name" label={copy.name} required disabled={pending} error={message("name")} value={draft.name} onChange={value=>set("name",value)}/></CraftGridItem>
          <CraftGridItem><CraftTextField name="email" label={copy.email} required disabled={pending} error={message("email")} type="email" value={draft.email} onChange={value=>set("email",value)}/></CraftGridItem>
          <CraftGridItem><CraftSelect name="status" label={copy.status} required disabled={pending} error={message("status")} value={draft.status}
            options={[{id:"active",label:copy.activeOne},{id:"inactive",label:copy.inactiveOne}]}
            onChange={value=>{if(value==="active"||value==="inactive")set("status",value);}}/></CraftGridItem>
          <CraftGridItem><CraftDatePicker name="registrationDate" label={copy.date} required disabled={pending} error={message("registrationDate")}
            value={draft.registrationDate||null} onChange={value=>set("registrationDate",value??"")}/></CraftGridItem>
          <CraftGridItem><CraftCurrencyField name="creditLimit" label={copy.limit} disabled={pending} error={message("creditLimit")}
            value={draft.creditLimit} currency="EUR" min={0} max={1_000_000} onChange={value=>set("creditLimit",value)}/></CraftGridItem>
        </CraftGrid>
        <CraftCheckbox label={copy.simulateSave} value={simulate} disabled={pending} onChange={setSimulate}/>
        <CraftStack direction="row" wrap>
          <CraftButton type="submit" loading={pending} loadingLabel={copy.saving}>{copy.save}</CraftButton>
          <CraftButton variant="secondary" disabled={pending} onPress={()=>{window.location.hash=paths.customers;}}>{copy.cancel}</CraftButton>
        </CraftStack>
      </CraftForm>
    </CraftPanel>
  </CraftStack>;
}
