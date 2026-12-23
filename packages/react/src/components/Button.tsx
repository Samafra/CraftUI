import {useCraftI18n} from "../i18n.js";
import { Button } from "react-aria-components";
import { cva } from "class-variance-authority";
import type { ReactNode, Ref } from "react";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {useActionDefaults} from "./actionContext.js";
import type {CraftButtonSize, CraftButtonVariant} from "./actionContext.js";
export type {CraftButtonSize, CraftButtonVariant} from "./actionContext.js";

/** Stable CraftUI contract; the underlying interaction engine is private. */
export interface CraftButtonProps {
  children: ReactNode;
  variant?: CraftButtonVariant;
  size?: CraftButtonSize;
  disabled?: boolean;
  autoFocus?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  type?: "button" | "submit" | "reset";
  onPress?: () => void;
  startIcon?: CraftIconName;
  endIcon?: CraftIconName;
  fullWidth?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  ref?: Ref<HTMLButtonElement>;
}

const buttonStyle = cva(
  "cu-inline-flex cu-items-center cu-justify-center cu-gap-2 cu-border cu-border-solid cu-rounded-control cu-font-semibold cu-cursor-pointer",
  {
    variants: {
      variant: {
        primary: "cu-bg-primary cu-text-on-primary cu-border-primary hover:cu-bg-primary-hover",
        secondary: "cu-bg-surface cu-text-ink cu-border-line hover:cu-bg-soft",
        danger: "cu-bg-danger cu-border-danger cu-text-on-danger hover:cu-bg-danger-hover",
        outline: "craft-button-outline",
        tertiary: "craft-button-tertiary",
      },
      size: {
        small: "craft-button-small cu-px-3 cu-py-2 cu-text-sm",
        medium: "craft-button-medium cu-px-4 cu-py-3 cu-text-sm",
        large: "craft-button-large cu-px-5 cu-py-4 cu-text-base",
      },
    },
    defaultVariants: { variant: "primary", size: "medium" },
  },
);
const iconSize:Record<CraftButtonSize,number>={small:16,medium:18,large:20};

export function CraftButton({
  children, variant, size, disabled, autoFocus, loading = false,
  loadingLabel:customLoadingLabel, type = "button", onPress, startIcon,endIcon,fullWidth=false,
  id,className,ref,"aria-label":ariaLabel,"aria-labelledby":ariaLabelledby,"aria-describedby":ariaDescribedby,
}: CraftButtonProps) {
  const {t}=useCraftI18n();
  const loadingLabel=customLoadingLabel??t("processing");
  const state=useActionDefaults({disabled,variant,size});
  return (
    <Button
      type={type}
      id={id} ref={ref}
      aria-label={ariaLabel} aria-labelledby={ariaLabelledby} aria-describedby={ariaDescribedby}
      className={buttonStyle({ variant:state.variant, size:state.size }) + " craft-button" + (fullWidth?" craft-button-full":"") + (className?` ${className}`:"")}
      isDisabled={state.disabled}
      autoFocus={autoFocus}
      isPending={loading}
      onPress={onPress}
    >
      {loading ? <><CraftIcon name="refresh" size={iconSize[state.size]}/>{loadingLabel}</> :
        <>{startIcon && <CraftIcon name={startIcon} size={iconSize[state.size]}/>}
          {children}{endIcon && <CraftIcon name={endIcon} size={iconSize[state.size]}/>}</>}
    </Button>
  );
}
