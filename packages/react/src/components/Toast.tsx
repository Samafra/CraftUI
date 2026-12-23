import {useCraftI18n} from "../i18n.js";
import {useEffect,useRef,useState} from "react";
import {CraftIcon} from "@craftui/icons";
import {CraftIconButton} from "./IconButton.js";
import {feedbackTone,toneIcon} from "./feedbackParts.js";
import type {CraftFeedbackTone} from "./feedbackParts.js";

export interface CraftToastItem {
  id:string;
  title:string;
  description?:string;
  tone?:CraftFeedbackTone;
  /** Persistent by default; positive durations are clamped to at least 5 seconds. */
  durationMs?:number;
  announce?:"polite"|"assertive"|"off";
}
export interface CraftToastProps {
  items:readonly CraftToastItem[];
  onDismiss:(id:string)=>void;
  label?:string;
  dismissLabel?:string;
  position?:"top-start"|"top-end"|"bottom-start"|"bottom-end";
  id?:string;
  className?:string;
}

function ToastItem({item,dismissLabel,onDismiss}:{item:CraftToastItem;dismissLabel:string;onDismiss:(id:string)=>void}) {
  const [hovered,setHovered]=useState(false);
  const [focused,setFocused]=useState(false);
  const [hidden,setHidden]=useState(()=>typeof document!=="undefined"&&document.hidden);
  const duration=Number.isFinite(item.durationMs)&&item.durationMs!>0?Math.min(2147483647,Math.max(5000,item.durationMs!)):0;
  const remaining=useRef(duration);
  const expired=useRef(false);
  const dismissRef=useRef(onDismiss);
  useEffect(()=>{dismissRef.current=onDismiss;},[onDismiss]);
  useEffect(()=>{remaining.current=duration;expired.current=false;},[duration]);
  useEffect(()=>{
    const update=()=>setHidden(document.hidden);
    document.addEventListener("visibilitychange",update);
    update();
    return ()=>document.removeEventListener("visibilitychange",update);
  },[]);
  useEffect(()=>{
    if(!duration||hovered||focused||hidden||expired.current) return;
    const start=Date.now();
    const timer=setTimeout(()=>{remaining.current=0;expired.current=true;dismissRef.current(item.id);},remaining.current);
    return ()=>{clearTimeout(timer);remaining.current=Math.max(0,remaining.current-(Date.now()-start));};
  },[duration,hovered,focused,hidden,item.id]);
  const tone=item.tone??"info";
  return <li className={"craft-toast-item "+feedbackTone({tone})} data-toast-id={item.id}
    onPointerEnter={event=>{if(event.pointerType==="mouse"||event.pointerType==="pen") setHovered(true);}}
    onPointerLeave={()=>setHovered(false)}
    onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget)) setFocused(false);}}>
    <CraftIcon name={toneIcon[tone]} size={20} className="craft-feedback-icon"/>
    <div className="craft-feedback-copy"><strong className="craft-feedback-title">{item.title}</strong>
      {item.description&&<div className="craft-feedback-description">{item.description}</div>}</div>
    <CraftIconButton variant="tertiary" size="small" icon="close" label={dismissLabel+": "+item.title} onPress={()=>onDismiss(item.id)}/>
  </li>;
}

/** A controlled, non-modal notification region. Keep mounted so live announcements can be updated.
 * The application owns the queue; no global singleton, experimental engine APIs or business actions. */
export function CraftToast({items,onDismiss,label:customLabel,dismissLabel:customDismissLabel,position="bottom-end",id,className}:CraftToastProps) {
  const {t}=useCraftI18n();
  const label=customLabel??t("notifications");
  const dismissLabel=customDismissLabel??t("closeToast");
  const region=useRef<HTMLDivElement>(null);
  const previous=useRef(new Set<string>());
  const outside=useRef<HTMLElement|null>(null);
  const pending=useRef<string|null>(null);
  const [announcements,setAnnouncements]=useState<{polite:CraftToastItem[];assertive:CraftToastItem[]}>({polite:[],assertive:[]});
  useEffect(()=>{
    const added=items.filter(item=>!previous.current.has(item.id));
    previous.current=new Set(items.map(item=>item.id));
    if(added.length) setAnnouncements({
      polite:added.filter(item=>(item.announce??"polite")==="polite"),
      assertive:added.filter(item=>item.announce==="assertive"),
    });
    if(!items.length) setAnnouncements(current=>current.polite.length||current.assertive.length?{polite:[],assertive:[]}:current);
    if(pending.current!==null&&!items.some(item=>item.id===pending.current)){
      pending.current=null;
      // Do not steal focus if the user moved elsewhere while the consumer processed dismissal.
      if(document.activeElement===document.body||region.current?.contains(document.activeElement)) {
        const next=region.current?.querySelector<HTMLButtonElement>(".craft-toast-item button");
        if(next) next.focus();
        else if(outside.current?.isConnected) outside.current.focus();
      }
    }
  },[items]);
  function dismiss(itemId:string){
    const active=document.activeElement?.closest("[data-toast-id]");
    if(active?.getAttribute("data-toast-id")===itemId&&region.current?.contains(active)) pending.current=itemId;
    onDismiss(itemId);
  }
  return <div ref={region} id={id} className={"craft-toast-region"+(className?" "+className:"")} data-position={position}
    role={items.length?"region":undefined} aria-label={items.length?label:undefined}
    onFocusCapture={event=>{
      if(event.relatedTarget instanceof HTMLElement&&!event.currentTarget.contains(event.relatedTarget)) outside.current=event.relatedTarget;
    }}>
    <div className="craft-nav-sr-only" role="status" aria-atomic="true">
      {announcements.polite.map(item=><span key={item.id}>{item.title}. {item.description} </span>)}
    </div>
    <div className="craft-nav-sr-only" role="alert" aria-atomic="true">
      {announcements.assertive.map(item=><span key={item.id}>{item.title}. {item.description} </span>)}
    </div>
    {items.length>0&&<ul className="craft-toast-list" role="list">
      {items.map(item=><ToastItem key={item.id} item={item} dismissLabel={dismissLabel} onDismiss={dismiss}/>)}
    </ul>}
  </div>;
}
