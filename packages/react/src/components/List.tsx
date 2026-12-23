import {useCraftI18n} from "../i18n.js";
import {useMemo} from "react";
import {GridList,GridListItem} from "react-aria-components";
import {CollectionContent,useCollectionSelection} from "./collectionParts.js";
import type {CraftCollectionItem,CraftCollectionProps} from "./collectionParts.js";
export type {CraftCollectionItem,CraftCollectionProps} from "./collectionParts.js";

export interface CraftListProps<T extends CraftCollectionItem> extends CraftCollectionProps<T>{
  items:readonly T[];
}

/** A grid list allows interactive row controls without placing buttons inside a listbox option. */
export function CraftList<T extends CraftCollectionItem>(props:CraftListProps<T>){
  const {t}=useCraftI18n();
  const {items,emptyLabel=t("noItems"),label,id,className}=props;
  const {unique,allowed,disabled}=useMemo(()=>{
    const seen=new Set<string>(),allowed=new Set<string>(),disabled=new Set<string>();
    const unique=items.filter(item=>{
      if(!item.id||seen.has(item.id))return false;
      seen.add(item.id);
      (item.disabled?disabled:allowed).add(item.id);
      return true;
    });
    return {unique,allowed,disabled};
  },[items]);
  const selection=useCollectionSelection(props,allowed,allowed);
  return <GridList aria-label={label} id={id} className={"craft-collection craft-list"+(className?" "+className:"")}
    selectionMode={selection.mode} selectionBehavior="toggle" selectedKeys={selection.visibleSelected}
    disabledKeys={disabled} disabledBehavior="all" onSelectionChange={selection.change}
    renderEmptyState={()=><span role="status" className="craft-collection-empty">{emptyLabel}</span>}>
    {unique.map(item=><GridListItem key={item.id} id={item.id} textValue={item.label} isDisabled={item.disabled} className="craft-collection-row"
      onAction={props.onActivate&&!item.disabled?()=>props.onActivate?.(item):undefined}>
      <CollectionContent item={item} props={props} disabled={Boolean(item.disabled)}/>
    </GridListItem>)}
  </GridList>;
}
