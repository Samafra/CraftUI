import {NumberField,Input,Button,Group} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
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
/** Keep the localized edit string private; expose committed numbers or null. */
export function CraftNumberField(props:CraftNumberFieldProps) {
  const {value,onChange,label,required,description,error,min,max,step=1,placeholder,formatOptions,commitBehavior="snap",hideSteppers=false}=props;
  return <NumberField {...fieldProps(props)} value={value!==null && Number.isFinite(value)?value:NaN}
    onChange={next=>onChange(Number.isFinite(next)?next:null)}
    minValue={min} maxValue={max} step={step} formatOptions={formatOptions} commitBehavior={commitBehavior}>
    <FieldLabel label={label} required={required}/>
    <Group className="craft-number-group" data-steppers={!hideSteppers}>
      <Input className="craft-control" placeholder={placeholder} inputMode={step % 1 !== 0 || (formatOptions?.maximumFractionDigits ?? 0)>0 ? "decimal" : undefined}/>
      {!hideSteppers && <div className="craft-number-steppers">
        <Button slot="increment" className="craft-number-step"><CraftIcon name="chevron-up" size={16}/></Button>
        <Button slot="decrement" className="craft-number-step"><CraftIcon name="chevron-down" size={16}/></Button>
      </div>}
    </Group>
    <FieldMessages description={description} error={error}/>
  </NumberField>;
}
