import {useCraftI18n} from "../i18n.js";
import {useEffect,useState} from "react";
import {Tabs,TabList,Tab,TabPanel} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import type {ReactNode} from "react";

export interface CraftTabItem {
  id:string;
  label:string;
  panel:ReactNode;
  icon?:CraftIconName;
  disabled?:boolean;
}
export interface CraftTabsProps {
  label:string;
  items:readonly CraftTabItem[];
  /** Omit for internal selection. Selected ids must refer to an enabled item when one exists. */
  selectedId?:string;
  defaultSelectedId?:string;
  onSelectionChange?:(id:string)=>void;
  orientation?:"horizontal"|"vertical";
  activation?:"automatic"|"manual";
  /** Inactive content is hidden but mounted. Hidden form inputs can still participate in submission. */
  keepMounted?:boolean;
  emptyLabel?:string;
  id?:string;
  className?:string;
}

/** React Aria owns roving focus, keyboard handling and accessible tab/panel associations.
 * Resolve stale ids before rendering so a changed collection never shows a missing panel. */
export function CraftTabs({label,items,selectedId,defaultSelectedId,onSelectionChange,orientation="horizontal",
  activation="automatic",keepMounted=false,emptyLabel:customEmptyLabel,id,className}:CraftTabsProps) {
  const {t}=useCraftI18n();
  const emptyLabel=customEmptyLabel??t("noTabs");
  const [ownId,setOwnId]=useState(defaultSelectedId);
  const controlled=selectedId!==undefined;
  const requested=controlled?selectedId:ownId;
  const available=items.filter(item=>!item.disabled);
  // When all tabs are disabled, keep one existing panel visible but prevent navigation.
  const allowed=available.length?available:items;
  const effective=allowed.some(item=>item.id===requested)?requested:allowed[0]?.id;
  useEffect(()=>{
    if(!controlled && ownId!==effective) setOwnId(effective);
  },[controlled,ownId,effective]);
  const classes="craft-tabs"+(className?" "+className:"");
  if(effective===undefined) return <div id={id} className={classes}><p className="craft-tabs-empty" role="status">{emptyLabel}</p></div>;
  return <Tabs id={id} className={classes} orientation={orientation} keyboardActivation={activation}
    selectedKey={effective} disabledKeys={items.filter(item=>item.disabled).map(item=>item.id)}
    onSelectionChange={key=>{
      const next=String(key);
      if(next===effective||!available.some(item=>item.id===next)) return;
      if(!controlled) setOwnId(next);
      onSelectionChange?.(next);
    }}>
    <TabList aria-label={label} className="craft-tab-list">
      {items.map(item=><Tab id={item.id} key={item.id} isDisabled={item.disabled} className="craft-tab">
        {item.icon && <CraftIcon name={item.icon} size={18}/>}
        <span>{item.label}</span>
      </Tab>)}
    </TabList>
    <div className="craft-tab-panels">
      {items.map(item=><TabPanel id={item.id} key={item.id} shouldForceMount={keepMounted} className="craft-tab-panel">
        {item.panel}
      </TabPanel>)}
    </div>
  </Tabs>;
}
