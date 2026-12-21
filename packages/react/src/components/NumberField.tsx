import {NumberFieldBase} from "./numberFieldBase.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftNumberFieldProps extends CraftFieldProps {
  /** null means empty; numeric values must be finite. */
  value: number | null;
  onChange: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  formatOptions?: Pick<Intl.NumberFormatOptions,"minimumFractionDigits"|"maximumFractionDigits"|"useGrouping">;
  commitBehavior?: "snap" | "validate";
  hideSteppers?: boolean;
}

export function CraftNumberField(props:CraftNumberFieldProps) {
  return <NumberFieldBase {...props}/>;
}
