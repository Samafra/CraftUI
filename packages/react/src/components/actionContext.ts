import {createContext,useContext} from "react";

export type CraftButtonVariant = "primary" | "secondary" | "danger" | "outline" | "tertiary";
export type CraftButtonSize = "small" | "medium" | "large";

interface ActionDefaults {
  disabled?: boolean;
  variant?: CraftButtonVariant;
  size?: CraftButtonSize;
}
export const ActionContext = createContext<ActionDefaults>({});

/** Group defaults are optional; disabled always propagates through nested groups. */
export function useActionDefaults({disabled,variant,size}:ActionDefaults) {
  const parent=useContext(ActionContext);
  return {disabled:Boolean(disabled || parent.disabled),variant:variant ?? parent.variant ?? "primary",
    size:size ?? parent.size ?? "medium"};
}
