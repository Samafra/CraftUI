import {useCraftI18n} from "../i18n.js";
import {useEffect,useState} from "react";
import type {ReactNode} from "react";
import {Checkbox,Text} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {CraftDropdownMenu} from "./DropdownMenu.js";
import type {CraftMenuItem} from "./DropdownMenu.js";

export interface CraftCollectionItem {
  id:string;
  label:string;
  description?:string;
  icon?:CraftIconName;
  disabled?:boolean;
}
export interface CraftCollectionProps<T extends CraftCollectionItem> {
  label:string;
  selectionMode?:"none"|"single"|"multiple";
  selectedIds?:readonly string[];
  defaultSelectedIds?:readonly string[];
  onSelectionChange?:(ids:readonly string[])=>void;
  onActivate?:(item:T)=>void;
  itemActions?:(item:T)=>readonly CraftMenuItem[];
  onItemAction?:(actionId:string,item:T)=>void;
  /** Render non-interactive content; the label is still used for typeahead. */
  renderItem?:(item:T)=>ReactNode;
  emptyLabel?:string;
  id?:string;
  className?:string;
}

export function validIds(ids:readonly string[],allowed:ReadonlySet<string>,single=false){
  const valid=[...new Set(ids)].filter(id=>allowed.has(id));
  return single?valid.slice(0,1):valid;
}
const sameIds=(a:readonly string[],b:readonly string[])=>a.length===b.length&&a.every((id,i)=>id===b[i]);

/** Keep public state as arrays of domain ids, never expose React Aria's "all" sentinel. */
export function useCollectionSelection<T extends CraftCollectionItem>(props:CraftCollectionProps<T>,allowed:ReadonlySet<string>,visible:ReadonlySet<string>){
  const mode=props.selectionMode??"none";
  const [own,setOwn]=useState<readonly string[]>(props.defaultSelectedIds??[]);
  const normalize=(ids:readonly string[])=>mode==="none"?[]:validIds(ids,allowed,mode==="single");
  const selected=normalize(props.selectedIds??own);
  useEffect(()=>{
    const next=normalize(own);
    if(!sameIds(own,next))setOwn(next);
  },[mode,allowed,own]);
  const change=(keys:"all"|Iterable<string|number>)=>{
    if(mode==="none")return;
    const requested=keys==="all"?[...visible]:[...keys].map(String).filter(id=>visible.has(id));
    // Hidden descendants remain selected when editing the visible selection.
    const next=normalize(mode==="multiple"?[...selected.filter(id=>!visible.has(id)),...requested]:requested);
    if(props.selectedIds===undefined)setOwn(next);
    if(!sameIds(selected,next))props.onSelectionChange?.(next);
  };
  return {mode,selected,visibleSelected:selected.filter(id=>visible.has(id)),change};
}
export function CollectionContent<T extends CraftCollectionItem>({item,props,disabled}:{item:T;props:CraftCollectionProps<T>;disabled:boolean}){
  const {t}=useCraftI18n();
  return <>
    {props.selectionMode==="multiple"&&<Checkbox slot="selection" aria-label={t("selectItem",{label:item.label})} className="craft-choice craft-checkbox craft-collection-check" isDisabled={disabled}>
      {({isSelected})=><span className="craft-choice-mark" aria-hidden="true">{isSelected&&<CraftIcon name="check" size={16}/>}</span>}
    </Checkbox>}
    {item.icon&&<CraftIcon name={item.icon} size={20} className="craft-collection-icon"/>}
    <div className="craft-collection-copy">
      {props.renderItem?props.renderItem(item):<span className="craft-collection-label">{item.label}</span>}
      {item.description&&<Text slot="description" className="craft-collection-description">{item.description}</Text>}
    </div>
    {props.itemActions&&props.onItemAction&&<CraftDropdownMenu label={t("itemActions",{label:item.label})} iconOnly startIcon="menu" variant="tertiary" size="small"
      disabled={disabled} items={props.itemActions(item)} onAction={id=>{if(!disabled)props.onItemAction?.(id,item);}}/>}
  </>;
}
