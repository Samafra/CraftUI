import {RadioGroup,RadioField,RadioButton,Text} from "react-aria-components";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftRadioOption {id:string;label:string;disabled?:boolean;description?:string}
export interface CraftRadioGroupProps extends CraftFieldProps {
  options: readonly CraftRadioOption[];
  value: string | null;
  onChange: (value:string)=>void;
  orientation?: "vertical" | "horizontal";
}
export function CraftRadioGroup(props:CraftRadioGroupProps) {
  const {options,value,onChange,label,required,description,error,orientation="vertical"}=props;
  return <RadioGroup {...fieldProps(props)} value={value} onChange={onChange} orientation={orientation}>
    <FieldLabel label={label} required={required}/>
    <div className="craft-radio-options" data-orientation={orientation}>
      {options.map(option=><RadioField key={option.id} className="craft-radio-option" value={option.id} isDisabled={option.disabled}>
        <RadioButton className="craft-choice craft-radio">
          <span className="craft-choice-mark" aria-hidden="true"><span className="craft-radio-dot"/></span>
          <span>{option.label}</span>
        </RadioButton>
        {option.description && <Text slot="description" className="craft-description">{option.description}</Text>}
      </RadioField>)}
    </div>
    <FieldMessages description={description} error={error}/>
  </RadioGroup>;
}
