import {useCraftI18n} from "../i18n.js";
import {CraftButton} from "./Button.js";
import {CraftButtonGroup} from "./ButtonGroup.js";
import {CraftDropdownMenu} from "./DropdownMenu.js";
import type {CraftDropdownMenuProps,CraftMenuItem} from "./DropdownMenu.js";
import type {CraftButtonSize,CraftButtonVariant} from "./actionContext.js";
import type {CraftIconName} from "@craftui/icons";

export interface CraftSplitButtonProps {
  label:string;
  menuLabel?:string;
  onPress:()=>void;
  items:readonly CraftMenuItem[];
  onAction:(id:string)=>void;
  variant?:CraftButtonVariant;
  size?:CraftButtonSize;
  startIcon?:CraftIconName;
  disabled?:boolean;
  primaryDisabled?:boolean;
  menuDisabled?:boolean;
  loading?:boolean;
  loadingLabel?:string;
  placement?:CraftDropdownMenuProps["placement"];
  onOpenChange?:(open:boolean)=>void;
  className?:string;
  id?:string;
}
/** Two genuine buttons: primary press never opens the menu, nor vice versa. */
export function CraftSplitButton({label,menuLabel,onPress,items,onAction,variant,size,startIcon,
  disabled,primaryDisabled,menuDisabled,loading=false,loadingLabel,placement="bottom-end",onOpenChange,className,id}:CraftSplitButtonProps) {
  const {t}=useCraftI18n();
  return <CraftButtonGroup id={id} label={label} connected disabled={disabled} variant={variant} size={size}
    className={"craft-split-button"+(className?` ${className}`:"")}>
    <CraftButton onPress={onPress} startIcon={startIcon} loading={loading} loadingLabel={loadingLabel} disabled={primaryDisabled}>{label}</CraftButton>
    <CraftDropdownMenu label={menuLabel??t("moreOptions",{label})} items={items} onAction={onAction} disabled={menuDisabled || loading}
      iconOnly placement={placement} onOpenChange={onOpenChange}/>
  </CraftButtonGroup>;
}
