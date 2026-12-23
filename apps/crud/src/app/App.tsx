import {useEffect,useMemo,useRef,useState,useSyncExternalStore} from "react";
import {CraftAlert,CraftBreadcrumb,CraftContainer,CraftIcon,CraftNavigationBar,CraftProvider,CraftSidebar} from "@craftui/react";
import type {CraftBreadcrumbItem,CraftNavigationLinkItem} from "@craftui/react";
import {applyCraftTheme,isCraftThemeMode} from "@craftui/theme";
import {appCopy} from "./copy";
import {isAppLocale,readLocale,readTheme,savePreference} from "./preferences";
import {parseRoute,paths} from "./routes";
import {useRequest} from "../features/useRequest";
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
export function App(){
  const hash=useSyncExternalStore(subscribe,getHash,()=>"");
  const route=parseRoute(hash);
  const [theme,setTheme]=useState(readTheme);
  const [locale,setLocale]=useState(readLocale);
  const copy=appCopy[locale];
  const id="id" in route?route.id:null;
  const [attempt,setAttempt]=useState(0);
  const [revision,setRevision]=useState(0);
  const [pending,setPending]=useState(false);
  const [notice,setNotice]=useState<"created"|"updated"|"saveError"|null>(null);
  const locked=useRef(false);
  // Writes are not aborted on route change. Keep one lock across all forms,
  // refresh the active read and only navigate if the originating form is still current.
  const save:SaveCustomer=async(input,id,simulate,isCurrent)=>{
    if(locked.current)throw new Error("write_pending");
    locked.current=true;setPending(true);setNotice(null);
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
    }finally{locked.current=false;setPending(false);}
  };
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
    if(lastHash.current!==hash){lastHash.current=hash;heading.current?.focus();}
  },[hash]);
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
        {notice&&<CraftAlert title={copy[notice]} tone={notice==="saveError"?"error":"success"}
          announce={notice==="saveError"?"assertive":"polite"} onDismiss={()=>setNotice(null)}>
          {notice==="saveError"?copy.checkBeforeRetry:undefined}
        </CraftAlert>}
        {pending&&<CraftAlert title={copy.savePending} announce="polite"/>}
        <div key={hash}>
          {route.kind==="home"?<HomePage key={revision} copy={copy}/>:
            route.kind==="customers"?<CustomersPage key={revision} copy={copy}/>:
            route.kind==="new"?<CustomerForm copy={copy} pending={pending} save={save}/>:
            route.kind==="detail"&&customer?<DetailPage customer={customer} copy={copy}/>:
            route.kind==="edit"&&customer?<CustomerForm customer={customer} copy={copy} pending={pending} save={save}/>:
            missing||route.kind==="notFound"?<MissingPage copy={copy} customer={missing}/>:
            <ReadFeedback copy={copy} failed={result.status==="error"} retry={()=>setAttempt(a=>a+1)}/>}
        </div>
      </CraftContainer>
    </div>
  </CraftProvider>;
}
