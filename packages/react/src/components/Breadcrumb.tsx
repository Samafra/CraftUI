import {useCraftI18n} from "../i18n.js";
import {Breadcrumb,Breadcrumbs} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {CraftLink} from "./Link.js";

export interface CraftBreadcrumbItem {
  id:string;
  label:string;
  /** Required for navigable ancestors; the last item is always current and inert. */
  href?:string;
  disabled?:boolean;
  icon?:CraftIconName;
}
export interface CraftBreadcrumbProps {
  items:readonly CraftBreadcrumbItem[];
  label?:string;
  id?:string;
  className?:string;
}

/** One hierarchy; no menus or routing state. An ordinary nav landmark owns an ordered list. */
export function CraftBreadcrumb({items,label:customLabel,id,className}:CraftBreadcrumbProps) {
  const {t}=useCraftI18n();
  const label=customLabel??t("breadcrumbs");
  if(!items.length) return null;
  return <nav id={id} aria-label={label} className={"craft-breadcrumb"+(className?" "+className:"")}>
    <Breadcrumbs className="craft-breadcrumb-list">
      {items.map((item,index)=><Breadcrumb id={item.id} key={item.id} className="craft-breadcrumb-item">
        {({isCurrent})=><>
          {index>0 && <span className="craft-breadcrumb-separator" aria-hidden="true"><CraftIcon name="chevron-right" size={16}/></span>}
          {isCurrent?<span className="craft-breadcrumb-current" aria-current="page">
            {item.icon && <CraftIcon name={item.icon} size={16}/>}<span>{item.label}</span>
          </span>:<CraftLink href={item.href??"#"} disabled={item.disabled||!item.href} startIcon={item.icon}>{item.label}</CraftLink>}
        </>}
      </Breadcrumb>)}
    </Breadcrumbs>
  </nav>;
}
