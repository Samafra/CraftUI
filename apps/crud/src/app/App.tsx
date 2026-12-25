import {useEffect,useMemo,useRef,useState,useSyncExternalStore} from "react";
import {CraftAlert,CraftCheckbox,CraftConfirmDialog,CraftStack,CraftBreadcrumb,CraftContainer,CraftIcon,CraftNavigationBar,CraftProvider,CraftSidebar} from "@craftui/react";
import type {CraftBreadcrumbItem,CraftNavigationLinkItem} from "@craftui/react";
import {applyCraftTheme,isCraftThemeMode} from "@craftui/theme";
import {appCopy} from "./copy";
import {isAppLocale,readLocale,readTheme,savePreference} from "./preferences";
import {parseRoute,paths} from "./routes";
import {useRequest} from "../features/useRequest";
import type {Customer} from "../domain/customer";
import {loadCustomer} from "../features/customerRead";
import {createHttpCustomerReader,customerReader,CustomerHttpError} from "../services/httpCustomerReader";
import {CustomersPage,DetailPage,HomePage,MissingPage,ReadFeedback} from "../pages/CustomerPages";

import {CustomerForm} from "../pages/CustomerForm";
import type {SaveCustomer} from "../pages/CustomerForm";

function subscribe(callback:()=>void){
  window.addEventListener("hashchange",callback);
  return ()=>window.removeEventListener("hashchange",callback);
}
const getHash=()=>window.location.hash;
type DeleteTarget={customer:Customer;hash:string};
type Notice="created"|"updated"|"saveError"|"deleted"|"alreadyDeleted"|"deleteError";
export function App(){
  const hash=useSyncExternalStore(subscribe,getHash,()=>"");
  const route=parseRoute(hash);
  const [theme,setTheme]=useState(readTheme);
  const [locale,setLocale]=useState(readLocale);
  const copy=appCopy[locale];
  const id="id" in route?route.id:null;
  const [attempt,setAttempt]=useState(0);
  const [revision,setRevision]=useState(0);
  const [pending,setPending]=useState<"save"|"delete"|null>(null);
  const [notice,setNotice]=useState<Notice|null>(null);
  const [selectedIds,setSelectedIds]=useState<readonly string[]>([]);
  const [target,setTarget]=useState<DeleteTarget|null>(null);
  const targetRef=useRef<DeleteTarget|null>(null);
  const [simulateDelete,setSimulateDelete]=useState(false);
  const [deleteDemoError,setDeleteDemoError]=useState(false);
  function closeDelete(){targetRef.current=null;setTarget(null);}
  function openDelete(customer:Customer){
    if(locked.current)return;
    const next={customer,hash:getHash()};
    targetRef.current=next;setTarget(next);setSimulateDelete(false);setDeleteDemoError(false);
  }
  const locked=useRef(false);
  // Writes are not aborted on route change. Keep one lock across all forms,
  // refresh the active read and only navigate if the originating form is still current.
  const save:SaveCustomer=async(input,id,simulate,isCurrent)=>{
    if(locked.current)throw new Error("write_pending");
    locked.current=true;setPending("save");setNotice(null);
    try{
      const writer=simulate?createHttpCustomerReader("/api/customers",true):customerReader;
      if(id===undefined)await writer.create(input);else await writer.update(id,input);
      const current=isCurrent();
      setRevision(value=>value+1);
      setNotice(id===undefined?"created":"updated");
      if(current)window.location.hash=paths.customers;
    }catch(error){
      if(!isCurrent())setNotice("saveError");
      throw error;
    }finally{locked.current=false;setPending(null);}
  };
  async function remove(){
    if(!target||targetRef.current!==target||target.hash!==getHash()||locked.current)return;
    const requested=target;
    locked.current=true;setPending("delete");setNotice(null);setDeleteDemoError(false);
    const simulate=simulateDelete;setSimulateDelete(false);
    const isCurrent=()=>targetRef.current===requested&&requested.hash===getHash();
    function reconcile(message:Notice,absent:boolean){
      const current=isCurrent();
      if(current)closeDelete();
      setSelectedIds(ids=>ids.filter(id=>id!==requested.customer.id));
      setRevision(value=>value+1);setNotice(message);
      if(absent&&current&&parseRoute(requested.hash).kind==="detail")window.location.hash=paths.customers;
    }
    try{
      await (simulate?createHttpCustomerReader("/api/customers",true):customerReader).remove(requested.customer.id);
      reconcile("deleted",true);
    }catch(error){
      if(error instanceof CustomerHttpError&&error.status===404){
        // A concurrent client may already have removed it. Reconcile without
        // claiming that this request was the one that deleted the record.
        reconcile("alreadyDeleted",true);
      }else if(simulate&&error instanceof CustomerHttpError&&error.status===500&&isCurrent()){
        // The local demo failure is known to happen before any mutation.
        setDeleteDemoError(true);
      }else{
        // A lost response is ambiguous. Close, refresh, and require a fresh
        // selection/confirmation rather than offer a blind repeat.
        reconcile("deleteError",false);
      }
    }finally{locked.current=false;setPending(null);}
  }
  const request=useMemo(()=>id===null?null:{id,hash,attempt,revision},[id,hash,attempt,revision]);
  const result=useRequest(request,loadCustomer);
  const customer=result.status==="ready"?result.data:undefined;
  const missing=id!==null&&result.status==="error"&&result.error instanceof CustomerHttpError&&result.error.status===404;
  const title=missing?copy.missing:copy[route.kind];
  const heading=useRef<HTMLHeadingElement>(null);
  const lastHash=useRef(hash);
  useEffect(()=>{
    document.documentElement.lang=locale;
    document.title=title+" · CraftUI";
  },[locale,title]);
  useEffect(()=>{
    applyCraftTheme(theme);
    savePreference("theme",theme);
  },[theme]);
  useEffect(()=>{savePreference("locale",locale);},[locale]);
  useEffect(()=>{
    // Leave the first keyboard stop available for skip navigation on initial load.
    // On subsequent native hash/history navigation, focus the new page heading.
    if(lastHash.current!==hash){
      lastHash.current=hash;
      closeDelete();setSelectedIds([]);
      heading.current?.focus();
    }
  },[hash]);
  // The deleted row/trigger may no longer be present for focus restoration.
  useEffect(()=>{
    if(notice!=="deleted"&&notice!=="alreadyDeleted"&&notice!=="deleteError")return;
    if(route.kind!=="customers")return;
    const frame=requestAnimationFrame(()=>heading.current?.focus());
    return ()=>cancelAnimationFrame(frame);
  },[revision,notice]);
  const links:readonly CraftNavigationLinkItem[]=[
    {id:"home",label:copy.home,href:paths.home,icon:"home"},
    {id:"customers",label:copy.customers,href:paths.customers,icon:"layers"},
    {id:"new",label:copy.new,href:paths.new,icon:"add"}
  ];
  const currentId=route.kind==="home"||route.kind==="customers"||route.kind==="new"?route.kind:undefined;
  const crumbs:CraftBreadcrumbItem[]=[{id:"home",label:copy.home,href:paths.home}];
  if(route.kind!=="home"){
    if(route.kind!=="notFound"&&route.kind!=="customers")crumbs.push({id:"customers",label:copy.customers,href:paths.customers});
    if(route.kind==="edit"&&customer)crumbs.push({id:"detail",label:customer.name,href:paths.detail(customer.id)});
    crumbs.push({id:"current",label:title});
  }
  return <CraftProvider locale={locale}>
    <button className="crud-skip" type="button" onClick={()=>heading.current?.focus()}>{copy.skip}</button>
    <header className="crud-header">
      <div className="crud-brand"><CraftIcon name="layers" size={28}/><div><strong>CraftUI</strong><span>{copy.app}</span></div></div>
      <div className="crud-preferences">
        <label>{copy.theme}<select value={theme} onChange={event=>{const value=event.target.value;if(isCraftThemeMode(value))setTheme(value);}}>
          <option value="system">{copy.system}</option><option value="light">{copy.light}</option><option value="dark">{copy.dark}</option>
        </select></label>
        <label>{copy.locale}<select value={locale} onChange={event=>{const value=event.target.value;if(isAppLocale(value))setLocale(value);}}>
          <option value="es-ES">Español</option><option value="ca-ES">Català</option><option value="en-US">English</option>
        </select></label>
      </div>
    </header>
    <div className="crud-shell">
      <div className="crud-desktop-nav"><CraftSidebar label={copy.nav} items={links} currentId={currentId} footer={copy.demo}/></div>
      <div className="crud-mobile-nav"><CraftNavigationBar label={copy.nav} items={links} currentId={currentId}/></div>
      <CraftContainer as="main" id="crud-main" size="xl" padding={0} className="crud-main">
        <CraftBreadcrumb items={crumbs} label={copy.breadcrumb}/>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {notice&&<CraftAlert title={copy[notice]} tone={notice==="saveError"||notice==="deleteError"?"error":notice==="alreadyDeleted"?"info":"success"}
          announce={notice==="saveError"||notice==="deleteError"?"assertive":"polite"} onDismiss={()=>setNotice(null)}>
          {notice==="saveError"?copy.checkBeforeRetry:notice==="deleteError"?copy.deleteCheck:undefined}
        </CraftAlert>}
        {pending&&<CraftAlert title={pending==="delete"?copy.deletePending:copy.savePending} announce="polite"/>}
        <div key={hash}>
          {route.kind==="home"?<HomePage key={revision} copy={copy}/>:
            route.kind==="customers"?<CustomersPage copy={copy} revision={revision} pending={pending!==null} selectedIds={selectedIds}
              onSelectionChange={setSelectedIds} onRemove={openDelete}/>:
            route.kind==="new"?<CustomerForm copy={copy} pending={pending!==null} save={save}/>:
            route.kind==="detail"&&customer?<DetailPage customer={customer} copy={copy} pending={pending!==null} onRemove={openDelete}/>:
            route.kind==="edit"&&customer?<CustomerForm customer={customer} copy={copy} pending={pending!==null} save={save}/>:
            missing||route.kind==="notFound"?<MissingPage copy={copy} customer={missing}/>:
            <ReadFeedback copy={copy} failed={result.status==="error"} retry={()=>setAttempt(a=>a+1)}/>}
        </div>
        {target&&target.hash===hash&&<CraftConfirmDialog open onOpenChange={open=>{if(!open&&!locked.current)closeDelete();}}
          title={copy.deleteTitle} description={copy.deleteDescription} confirmLabel={copy.remove} cancelLabel={copy.cancel}
          confirmVariant="danger" closeOnConfirm={false} confirmLoading={pending==="delete"} loadingLabel={copy.deleting}
          onConfirm={()=>void remove()}>
          <CraftStack gap={3}>
            <p><strong>{target.customer.name}</strong> · {target.customer.email}</p>
            {deleteDemoError&&<CraftAlert title={copy.deleteDemoError} tone="error" announce="assertive"/>}
            <CraftCheckbox label={copy.simulateDelete} value={simulateDelete} disabled={pending!==null} onChange={setSimulateDelete}/>
          </CraftStack>
        </CraftConfirmDialog>}
      </CraftContainer>
    </div>
  </CraftProvider>;
}
