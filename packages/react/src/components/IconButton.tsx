import {useCraftI18n} from "../i18n.js";
import {Button} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import type {CraftButtonProps} from "./Button.js";
import {useActionDefaults} from "./actionContext.js";
import {cva} from "class-variance-authority";

/** Label is mandatory even when the only visible content is an icon. */
export interface CraftIconButtonProps extends Omit<CraftButtonProps,"children"|"startIcon"|"endIcon"|"fullWidth"|"aria-label"|"aria-labelledby"> {
  icon: CraftIconName;
  label: string;
}
const variants=cva("craft-button craft-action-icon",{
  variants:{
    variant:{
      primary:"cu-bg-primary cu-text-on-primary cu-border-primary hover:cu-bg-primary-hover",
      secondary:"cu-bg-surface cu-text-ink cu-border-line hover:cu-bg-soft",
      danger:"cu-bg-danger cu-border-danger cu-text-on-danger hover:cu-bg-danger-hover",
      outline:"craft-button-outline",
      tertiary:"craft-button-tertiary",
    },
    size:{small:"craft-action-icon-small",medium:"craft-action-icon-medium",large:"craft-action-icon-large"},
  }
});
export function CraftIconButton({icon,label,variant,size,disabled,autoFocus,loading=false,loadingLabel:customLoadingLabel,type="button",onPress,id,className,ref,"aria-describedby":ariaDescribedby}:CraftIconButtonProps) {
  const {t}=useCraftI18n();
  const loadingLabel=customLoadingLabel??t("processing");
  const state=useActionDefaults({disabled,variant,size});
  const iconSize={small:16,medium:20,large:24}[state.size];
  return <Button id={id} ref={ref} type={type} onPress={onPress} isDisabled={state.disabled} autoFocus={autoFocus} isPending={loading}
    aria-label={loading?`${label}: ${loadingLabel}`:label} aria-describedby={ariaDescribedby}
    className={variants({variant:state.variant,size:state.size})+(className?` ${className}`:"")}>
    <CraftIcon name={loading?"refresh":icon} size={iconSize}/>
  </Button>;
}
