import {useCraftI18n} from "../i18n.js";
import {useRef} from "react";
import {Select} from "react-aria-components";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {SelectorOptions,SelectorTrigger} from "./selectParts.js";
import type {CraftClearableSelectorProps,CraftOption} from "./selectParts.js";

export interface CraftMultiSelectProps extends CraftClearableSelectorProps {
  value:readonly string[];
  onChange:(value:string[])=>void;
  closeOnSelect?:boolean;
}
export function CraftMultiSelect(props:CraftMultiSelectProps) {
  const {t}=useCraftI18n();
  const {label,options,value,onChange,placeholder=t("selectMultiple"),emptyLabel=t("noOptions"),disabled,required,
    description,error,clearable=true,clearLabel=t("clearMultiple"),closeOnSelect=false}=props;
  const trigger=useRef<HTMLButtonElement>(null);
  return <Select<CraftOption,"multiple"> {...fieldProps(props)} selectionMode="multiple" value={value}
    onChange={keys=>onChange(keys.map(String))} placeholder={placeholder} allowsEmptyCollection shouldCloseOnSelect={closeOnSelect}>
    <FieldLabel label={label} required={required}/>
    <SelectorTrigger buttonRef={trigger} clearable={clearable} clearLabel={clearLabel}
      clearDisabled={Boolean(disabled || value.length===0)} onClear={()=>{onChange([]);trigger.current?.focus();}}/>
    <SelectorOptions options={options} emptyLabel={emptyLabel}/>
    <FieldMessages description={description} error={error}/>
  </Select>;
}
