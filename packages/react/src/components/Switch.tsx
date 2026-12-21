import {SwitchField,SwitchButton} from "react-aria-components";
import {FieldMessages,RequiredMark,fieldProps} from "./fieldParts.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftSwitchProps extends CraftFieldProps {
  value:boolean;
  onChange:(value:boolean)=>void;
  submissionValue?:string;
}
/** A switch changes a Boolean setting; the consumer owns the value. */
export function CraftSwitch(props:CraftSwitchProps) {
  const {label,value,onChange,submissionValue="on",description,error,required}=props;
  return <SwitchField {...fieldProps(props)} isSelected={value} onChange={onChange} value={submissionValue}>
    <SwitchButton className="craft-choice craft-switch">
      <span className="craft-switch-track" aria-hidden="true"><span className="craft-switch-thumb"/></span>
      <span>{label}<RequiredMark required={required}/></span>
    </SwitchButton>
    <FieldMessages description={description} error={error}/>
  </SwitchField>;
}
