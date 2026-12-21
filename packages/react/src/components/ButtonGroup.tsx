import type {ReactNode} from "react";
import {ActionContext,useActionDefaults} from "./actionContext.js";
import type {CraftButtonVariant,CraftButtonSize} from "./actionContext.js";

export interface CraftButtonGroupProps {
  label: string;
  children: ReactNode;
  orientation?: "horizontal" | "vertical";
  connected?: boolean;
  disabled?: boolean;
  variant?: CraftButtonVariant;
  size?: CraftButtonSize;
  className?: string;
  id?: string;
}
/** Ordinary group, not a toolbar: native Tab order and independent actions. */
export function CraftButtonGroup({label,children,orientation="horizontal",connected=false,disabled,variant,size,className,id}:CraftButtonGroupProps) {
  // For unset size and variant the nearest group supplies defaults. Individual
  // button props override these values, except a disabled group cannot be bypassed.
  const defaults=useActionDefaults({disabled,variant,size});
  return <ActionContext.Provider value={defaults}>
    <div id={id} role="group" aria-label={label} aria-disabled={defaults.disabled || undefined}
      className={"craft-button-group"+(className?` ${className}`:"")}
      data-orientation={orientation} data-connected={connected}>{children}</div>
  </ActionContext.Provider>;
}
