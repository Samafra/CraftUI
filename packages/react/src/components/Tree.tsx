import {useCraftI18n} from "../i18n.js";
import {useEffect,useMemo,useState} from "react";
import type {ReactNode} from "react";
import {Button,Tree,TreeItem,TreeItemContent} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {CollectionContent,useCollectionSelection,validIds} from "./collectionParts.js";
import type {CraftCollectionItem,CraftCollectionProps} from "./collectionParts.js";

export interface CraftTreeNode extends CraftCollectionItem {
  children?:readonly CraftTreeNode[];
}
type RecursiveNode<T> = CraftCollectionItem & {children?:readonly T[]};
export interface CraftTreeProps<T extends RecursiveNode<T>> extends CraftCollectionProps<T>{
  items:readonly T[];
  expandedIds?:readonly string[];
  defaultExpandedIds?:readonly string[];
  onExpandedChange?:(ids:readonly string[])=>void;
}
type Entry<T>={item:T;children:Entry<T>[];disabled:boolean;};
function indexTree<T extends RecursiveNode<T>>(items:readonly T[]){
  const seen=new Set<string>(),allowed=new Set<string>(),disabled=new Set<string>(),branches=new Set<string>();
  function visit(nodes:readonly T[],parentDisabled=false):Entry<T>[] {
    const result:Entry<T>[]=[];
    for(const item of nodes){
      // Global uniqueness also cuts cycles and repeated references before recursion.
      if(!item.id||seen.has(item.id))continue;
      seen.add(item.id);
      const blocked=parentDisabled||Boolean(item.disabled);
      (blocked?disabled:allowed).add(item.id);
      const children=visit(item.children??[],blocked);
      if(children.length&&!blocked)branches.add(item.id);
      result.push({item,children,disabled:blocked});
    }
    return result;
  }
  return {roots:visit(items),allowed,disabled,branches};
}
export function CraftTree<T extends RecursiveNode<T>>(props:CraftTreeProps<T>){
  const {t}=useCraftI18n();
  const {items,label,id,className,emptyLabel=t("noItems")}=props;
  const {roots,allowed,disabled,branches}=useMemo(()=>indexTree(items),[items]);
  const [ownExpanded,setOwnExpanded]=useState<readonly string[]>(props.defaultExpandedIds??[]);
  const expanded=validIds(props.expandedIds??ownExpanded,branches);
  const expandedSet=new Set(expanded);
  useEffect(()=>{
    const next=validIds(ownExpanded,branches);
    if(next.length!==ownExpanded.length)setOwnExpanded(next);
  },[branches,ownExpanded]);
  const visible=new Set<string>();
  function collect(entries:Entry<T>[]){
    for(const entry of entries){
      if(!entry.disabled)visible.add(entry.item.id);
      if(expandedSet.has(entry.item.id))collect(entry.children);
    }
  }
  collect(roots);
  const selection=useCollectionSelection(props,allowed,visible);
  function render(entries:Entry<T>[]):ReactNode {
    return entries.map(({item,children,disabled:blocked})=><TreeItem key={item.id} id={item.id} textValue={item.label}
      aria-label={item.label} className="craft-collection-row craft-tree-row" isDisabled={blocked}
      onAction={props.onActivate&&!blocked?()=>props.onActivate?.(item):undefined}>
      <TreeItemContent>
        {({isExpanded,level,hasChildItems})=><div className="craft-tree-content" style={{paddingInlineStart:`min(calc(var(--craft-space-4) * ${Math.min(level-1,12)}), 28%)`}}>
          {hasChildItems?<Button slot="chevron" aria-label={t(isExpanded?"collapseItem":"expandItem",{label:item.label})}
            className="craft-button craft-button-tertiary craft-action-icon craft-action-icon-small craft-tree-chevron" isDisabled={blocked}>
            <CraftIcon name={isExpanded?"chevron-down":"chevron-right"} size={16}/>
          </Button>:<span className="craft-tree-spacer" aria-hidden="true"/>}
          <CollectionContent item={item} props={props} disabled={blocked}/>
        </div>}
      </TreeItemContent>
      {render(children)}
    </TreeItem>);
  }
  return <Tree aria-label={label} id={id} className={"craft-collection craft-tree"+(className?" "+className:"")}
    selectionMode={selection.mode} selectionBehavior="toggle" selectedKeys={selection.visibleSelected}
    disabledKeys={disabled} disabledBehavior="all" onSelectionChange={selection.change}
    expandedKeys={expanded} onExpandedChange={keys=>{
      const next=validIds([...keys].map(String),branches);
      if(props.expandedIds===undefined)setOwnExpanded(next);
      props.onExpandedChange?.(next);
    }}
    renderEmptyState={()=><span role="status" className="craft-collection-empty">{emptyLabel}</span>}>
    {render(roots)}
  </Tree>;
}
