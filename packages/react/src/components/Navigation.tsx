import {useCraftI18n} from "../i18n.js";
import {useEffect,useId,useState} from "react";
import type {ReactNode} from "react";
import {Button} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {CraftLink} from "./Link.js";

export interface CraftNavigationLinkItem {
  kind?:"link";
  id:string;
  label:string;
  href:string;
  icon?:CraftIconName;
  disabled?:boolean;
  target?:"_self"|"_blank";
}
export interface CraftNavigationGroup {
  kind:"group";
  id:string;
  label:string;
  icon?:CraftIconName;
  disabled?:boolean;
  defaultExpanded?:boolean;
  children:readonly CraftNavigationLinkItem[];
}
export type CraftNavigationItem=CraftNavigationLinkItem|CraftNavigationGroup;

interface NavigationProps {
  label:string;
  /** Id of the current route, supplied by the consumer. */
  currentId?:string;
  id?:string;
  className?:string;
}
export interface CraftMenuProps extends NavigationProps {
  items:readonly CraftNavigationItem[];
}
export interface CraftNavigationBarProps extends NavigationProps {
  items:readonly CraftNavigationLinkItem[];
}
export interface CraftSidebarProps extends CraftMenuProps {
  header?:ReactNode;
  footer?:ReactNode;
  collapsible?:boolean;
  collapsed?:boolean;
  defaultCollapsed?:boolean;
  onCollapsedChange?:(collapsed:boolean)=>void;
  expandLabel?:string;
  collapseLabel?:string;
}

function NavigationLink({item,currentId,disabled}:{
  item:CraftNavigationLinkItem;currentId?:string;disabled?:boolean;
}) {
  const blocked=disabled||item.disabled;
  return <li className="craft-navigation-item">
    <CraftLink className="craft-navigation-link" variant="quiet" href={item.href}
      startIcon={item.icon} target={item.target} disabled={blocked}
      current={!blocked&&item.id===currentId}>{item.label}</CraftLink>
  </li>;
}

/** Disclosure rather than an ARIA menu: nested items are native navigation links. */
function NavigationGroup({item,currentId}:{item:CraftNavigationGroup;currentId?:string}) {
  const panelId=useId();
  const active=!item.disabled&&item.children.some(child=>!child.disabled&&child.id===currentId);
  const [expanded,setExpanded]=useState(Boolean(active||item.defaultExpanded));
  // Reveal the current destination when the application changes route.
  useEffect(()=>{if(active) setExpanded(true);},[active,currentId]);
  return <li className="craft-navigation-item">
    <Button className="craft-navigation-group" isDisabled={item.disabled}
      aria-expanded={expanded} aria-controls={panelId} onPress={()=>setExpanded(value=>!value)}>
      {item.icon&&<CraftIcon name={item.icon} size={16}/>}
      <span>{item.label}</span>
      <CraftIcon name={expanded?"chevron-up":"chevron-down"} size={16}/>
    </Button>
    <ul className="craft-navigation-list craft-navigation-nested" id={panelId} hidden={!expanded}>
      {item.children.map(child=><NavigationLink key={child.id} item={child} currentId={currentId} disabled={item.disabled}/>)}
    </ul>
  </li>;
}

/** A vertical navigation landmark, with at most one level of disclosure groups. */
export function CraftMenu({label,items,currentId,id,className}:CraftMenuProps) {
  if(!items.length) return null;
  return <nav id={id} aria-label={label} className={"craft-menu"+(className?" "+className:"")}>
    <ul className="craft-navigation-list">
      {items.map(item=>item.kind==="group"
        ?<NavigationGroup key={item.id} item={item} currentId={currentId}/>
        :<NavigationLink key={item.id} item={item} currentId={currentId}/>)}
    </ul>
  </nav>;
}

/** Horizontal native links wrap instead of disappearing at a narrow viewport. */
export function CraftNavigationBar({label,items,currentId,id,className}:CraftNavigationBarProps) {
  if(!items.length) return null;
  return <nav id={id} aria-label={label} className={"craft-navigation-bar"+(className?" "+className:"")}>
    <ul className="craft-navigation-list">
      {items.map(item=><NavigationLink key={item.id} item={item} currentId={currentId}/>)}
    </ul>
  </nav>;
}

/** Inline sidebar, not a modal drawer. Hidden content is excluded from keyboard navigation. */
export function CraftSidebar({label,items,currentId,id,className,header,footer,collapsible=false,
  collapsed,defaultCollapsed=false,onCollapsedChange,expandLabel:customExpandLabel,collapseLabel:customCollapseLabel}:CraftSidebarProps) {
  const {t}=useCraftI18n();
  const expandLabel=customExpandLabel??t("expandMenu");
  const collapseLabel=customCollapseLabel??t("collapseMenu");
  const panelId=useId();
  const [internal,setInternal]=useState(defaultCollapsed);
  const closed=collapsible&&(collapsed??internal);
  return <aside id={id} aria-label={label} data-collapsed={closed?"true":undefined}
    className={"craft-sidebar"+(className?" "+className:"")}>
    {collapsible&&<Button className="craft-sidebar-toggle" aria-expanded={!closed} aria-controls={panelId}
      onPress={()=>{
        const next=!closed;
        if(collapsed===undefined) setInternal(next);
        onCollapsedChange?.(next);
      }}>
      <CraftIcon name={closed?"menu":"close"} size={18}/><span>{closed?expandLabel:collapseLabel}</span>
    </Button>}
    <div id={panelId} className="craft-sidebar-content" hidden={closed}>
      {header!=null&&<div className="craft-sidebar-header">{header}</div>}
      <CraftMenu label={label} items={items} currentId={currentId}/>
      {footer!=null&&<div className="craft-sidebar-footer">{footer}</div>}
    </div>
  </aside>;
}
