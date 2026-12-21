import {CheckboxField,CheckboxButton} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {FieldMessages,RequiredMark,fieldProps} from "./fieldParts.js";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftCheckboxProps extends CraftFieldProps {
  value: boolean;
  onChange: (value:boolean)=>void;
  indeterminate?: boolean;
  /** Value submitted with a native form when checked. Defaults to "on". */
  submissionValue?: string;
}
export function CraftCheckbox(props:CraftCheckboxProps) {
  const {label,value,onChange,indeterminate,submissionValue="on",description,error,required}=props;
  return <CheckboxField {...fieldProps(props)} isSelected={value} onChange={onChange}
    isIndeterminate={indeterminate} value={submissionValue}>
    <CheckboxButton className="craft-choice craft-checkbox">
      {({isIndeterminate,isSelected})=><>
        <span className="craft-choice-mark" aria-hidden="true">
          {isIndeterminate?<span className="craft-checkbox-dash"/>:isSelected?<CraftIcon name="check" size={16}/>:null}
        </span>
        <span>{label}<RequiredMark required={required}/></span>
      </>}
    </CheckboxButton>
    <FieldMessages description={description} error={error}/>
  </CheckboxField>;
}
