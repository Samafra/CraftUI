import {useCraftI18n} from "../i18n.js";
import {useState,useEffect,useRef} from "react";
import {MenuTrigger,Popover,Menu,MenuItem,Separator} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {CraftButton} from "./Button.js";
import {CraftIconButton} from "./IconButton.js";
import {useActionDefaults} from "./actionContext.js";
import type {CraftButtonSize,CraftButtonVariant} from "./actionContext.js";

export interface CraftMenuAction {
  kind?: "action";
  id: string;
  label: string;
  icon?: CraftIconName;
  disabled?: boolean;
  danger?: boolean;
}
export interface CraftMenuSeparator {kind:"separator";id:string}
export type CraftMenuItem = CraftMenuAction | CraftMenuSeparator;
export type CraftMenuPlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";
export interface CraftDropdownMenuProps {
  label: string;
  items: readonly CraftMenuItem[];
  onAction: (id:string)=>void;
  disabled?: boolean;
  variant?: CraftButtonVariant;
  size?: CraftButtonSize;
  iconOnly?: boolean;
  startIcon?: CraftIconName;
  placement?: CraftMenuPlacement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open:boolean)=>void;
  className?: string;
  id?: string;
}
const placements={"bottom-start":"bottom start","bottom-end":"bottom end","top-start":"top start","top-end":"top end"} as const;

/** A single-level action menu. React Aria owns focus, keyboard and dismissal. */
export function CraftDropdownMenu({label,items,onAction,disabled,variant,size,iconOnly=false,startIcon,placement="bottom-start",
  open,defaultOpen=false,onOpenChange,className,id}:CraftDropdownMenuProps) {
  const {locale}=useCraftI18n();
  const state=useActionDefaults({disabled,variant,size});
  const actionable=items.some(item=>item.kind!=="separator" && !item.disabled);
  const inactive=state.disabled || !actionable;
  const [ownOpen,setOwnOpen]=useState(defaultOpen);
  const controlled=open!==undefined;
  const requested=open ?? ownOpen;
  // A disabled/empty trigger cannot leave an overlay mounted; notify the
  // controller and clear an uncontrolled request when availability changes.
  const notified=useRef(false);
  useEffect(()=>{
    if(!inactive || !requested) { notified.current=false; return; }
    if(!controlled) setOwnOpen(false);
    if(!notified.current) { notified.current=true; onOpenChange?.(false); }
  },[inactive,requested,controlled,onOpenChange]);
  const change=(next:boolean)=>{
    if(next && inactive) return;
    if(!controlled) setOwnOpen(next);
    onOpenChange?.(next);
  };
  return <MenuTrigger isOpen={!inactive && requested} onOpenChange={change}>
    {iconOnly
      ? <CraftIconButton id={id} label={label} icon={startIcon ?? "chevron-down"} disabled={inactive} variant={state.variant} size={state.size} className={className}/>
      : <CraftButton id={id} disabled={inactive} variant={state.variant} size={state.size} startIcon={startIcon} endIcon="chevron-down" className={className}>{label}</CraftButton>}
    <Popover lang={locale} className="craft-popover craft-action-popover" placement={placements[placement]}>
      <Menu aria-label={label} className="craft-action-menu" onAction={key=>{
        const item=items.find(value=>value.id===key);
        if(!inactive && item && item.kind!=="separator" && !item.disabled) onAction(item.id);
      }}>
        {items.map(item=>item.kind==="separator"
          ? <Separator key={item.id} className="craft-action-separator"/>
          : <MenuItem key={item.id} id={item.id} textValue={item.label} isDisabled={item.disabled}
              className="craft-action-menu-item" data-danger={Boolean(item.danger)}>
              {item.icon && <CraftIcon name={item.icon} size={18}/>}
              <span>{item.label}</span>
            </MenuItem>)}
      </Menu>
    </Popover>
  </MenuTrigger>;
}
