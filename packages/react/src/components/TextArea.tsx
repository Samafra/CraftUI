import {TextField,TextArea} from "react-aria-components";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import type {CraftTextValueProps} from "./fieldParts.js";

export interface CraftTextAreaProps extends CraftTextValueProps {
  rows?: number;
  resize?: "none" | "vertical";
}
/** TextField supplies the same label, description and validation context as a one-line field. */
export function CraftTextArea(props:CraftTextAreaProps) {
  const {label,value,onChange,required,description,error,placeholder,minLength,maxLength,autoComplete,rows=3,resize="vertical"}=props;
  return <TextField {...fieldProps(props)} value={value} onChange={onChange} minLength={minLength} maxLength={maxLength} autoComplete={autoComplete}>
    <FieldLabel label={label} required={required}/>
    <TextArea rows={Number.isFinite(rows)?Math.max(1,Math.floor(rows)):3} className="craft-control craft-textarea" data-resize={resize} placeholder={placeholder}/>
    <FieldMessages description={description} error={error}/>
  </TextField>;
}
