import {useCraftI18n} from "../i18n.js";
import {useRef} from "react";
import {Select} from "react-aria-components";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {SelectorOptions,SelectorTrigger} from "./selectParts.js";
import type {CraftClearableSelectorProps,CraftOption} from "./selectParts.js";
export type {CraftOption} from "./selectParts.js";

export interface CraftSelectProps extends CraftClearableSelectorProps {
  value:string|null;
  onChange:(value:string|null)=>void;
}

export function CraftSelect(props:CraftSelectProps) {
  const {t}=useCraftI18n();
  const {label,options,value,onChange,placeholder=t("select"),emptyLabel=t("noOptions"),disabled,required,
    description,error,clearable=false,clearLabel=t("clearSelection")}=props;
  const trigger=useRef<HTMLButtonElement>(null);
  return <Select<CraftOption> {...fieldProps(props)} value={value}
    onChange={key=>onChange(key===null?null:String(key))} placeholder={placeholder} allowsEmptyCollection>
    <FieldLabel label={label} required={required}/>
    <SelectorTrigger buttonRef={trigger} clearable={clearable} clearLabel={clearLabel}
      clearDisabled={Boolean(disabled || value===null)} onClear={()=>{onChange(null);trigger.current?.focus();}}/>
    <SelectorOptions options={options} emptyLabel={emptyLabel}/>
    <FieldMessages description={description} error={error}/>
  </Select>;
}
