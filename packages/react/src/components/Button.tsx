import { Button } from "react-aria-components";
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

/** Stable CraftUI contract; the underlying interaction engine is private. */
export interface CraftButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  type?: "button" | "submit" | "reset";
  onPress?: () => void;
}

const buttonStyle = cva(
  "cu-inline-flex cu-items-center cu-justify-center cu-gap-2 cu-border cu-border-solid cu-rounded-control cu-font-semibold cu-cursor-pointer",
  {
    variants: {
      variant: {
        primary: "cu-bg-primary cu-text-on-primary cu-border-primary hover:cu-bg-primary-hover",
        secondary: "cu-bg-surface cu-text-ink cu-border-line hover:cu-bg-soft",
        danger: "cu-bg-danger cu-border-danger cu-text-on-danger hover:cu-bg-danger-hover",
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

export function CraftButton({
  children, variant, size, disabled, loading = false,
  loadingLabel = "Procesando…", type = "button", onPress,
}: CraftButtonProps) {
  return (
    <Button
      type={type}
      className={buttonStyle({ variant, size }) + " craft-button"}
      isDisabled={disabled}
      isPending={loading}
      onPress={onPress}
    >
      {loading ? loadingLabel : children}
    </Button>
  );
}
