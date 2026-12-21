import {Input, TextField} from "react-aria-components";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import type {CraftTextValueProps} from "./fieldParts.js";

export interface CraftTextFieldProps extends CraftTextValueProps {
  type?: "text" | "email" | "tel" | "url" | "password" | "search";
  inputMode?: "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
  pattern?: string;
}
export function CraftTextField(props:CraftTextFieldProps) {
  const {value,onChange,label,required,description,error,placeholder,type="text",inputMode,pattern,minLength,maxLength,autoComplete}=props;
  return <TextField {...fieldProps(props)} value={value} onChange={onChange} type={type}
    inputMode={inputMode} pattern={pattern} minLength={minLength} maxLength={maxLength} autoComplete={autoComplete}>
    <FieldLabel label={label} required={required}/>
    <Input className="craft-control" placeholder={placeholder}/>
    <FieldMessages description={description} error={error}/>
  </TextField>;
}
