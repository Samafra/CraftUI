import {useCraftI18n} from "../i18n.js";
import {useEffect,useState} from "react";
import {Button,Input,TextField} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import type {CraftTextValueProps} from "./fieldParts.js";

export interface CraftPasswordFieldProps extends CraftTextValueProps {
  pattern?:string;
  showLabel?:string;
  hideLabel?:string;
}
export function CraftPasswordField(props:CraftPasswordFieldProps) {
  const {t}=useCraftI18n();
  const {label,value,onChange,required,description,error,placeholder,minLength,maxLength,pattern,
    autoComplete="current-password",showLabel=t("showPassword"),hideLabel=t("hidePassword"),disabled,readOnly}=props;
  const [revealed,setRevealed]=useState(false);
  const inactive=Boolean(disabled || readOnly);
  // A temporarily inactive control must not reveal a previously visible secret again.
  useEffect(()=>{if(inactive) setRevealed(false);},[inactive]);
  const visible=revealed && !inactive;
  return <TextField {...fieldProps(props)} value={value} onChange={onChange} type={visible?"text":"password"}
    minLength={minLength} maxLength={maxLength} pattern={pattern} autoComplete={autoComplete}>
    <FieldLabel label={label} required={required}/>
    <div className="craft-input-action-group" data-action={true}>
      <Input className="craft-control" placeholder={placeholder} autoCapitalize="none" spellCheck={false}/>
      <Button type="button" className="craft-input-action" isDisabled={inactive}
        aria-label={visible?hideLabel:showLabel} onPress={()=>setRevealed(v=>!v)}>
        <CraftIcon name={visible?"eye-off":"eye"} size={20}/>
      </Button>
    </div>
    <FieldMessages description={description} error={error}/>
  </TextField>;
}
