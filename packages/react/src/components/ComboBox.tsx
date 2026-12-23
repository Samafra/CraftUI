import {useCraftI18n} from "../i18n.js";
import {Button,ComboBox,Group,Input} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import {SelectorOptions} from "./selectParts.js";
import type {CraftSelectorProps,CraftOption} from "./selectParts.js";

export interface CraftComboBoxProps extends CraftSelectorProps {
  value:string|null;
  onChange:(value:string|null)=>void;
  readOnly?:boolean;
  /** Called for both typed input and updates caused by selection/reversion. */
  onInputChange?:(text:string)=>void;
  menuTrigger?:"input"|"focus"|"manual";
}
/** The query is internal: it is not the committed option id. Free text is not a valid selection. */
export function CraftComboBox(props:CraftComboBoxProps) {
  const {t}=useCraftI18n();
  const {label,options,value,onChange,onInputChange,placeholder=t("searchSelect"),
    emptyLabel=t("noMatches"),required,description,error,menuTrigger="input"}=props;
  return <ComboBox<CraftOption> {...fieldProps(props)} value={value} onChange={key=>onChange(key===null?null:String(key))}
    onInputChange={onInputChange} menuTrigger={menuTrigger} allowsEmptyCollection allowsCustomValue={false} formValue="key">
    <FieldLabel label={label} required={required}/>
    <Group className="craft-input-action-group" data-action={true}>
      <Input className="craft-control" placeholder={placeholder}/>
      <Button className="craft-input-action" type="button"><CraftIcon name="chevron-down" size={18}/></Button>
    </Group>
    {/* ListBox owns the collection rather than passing controlled items to ComboBox:
        this enables React Aria's local, locale-sensitive default filtering. */}
    <SelectorOptions options={options} emptyLabel={emptyLabel}/>
    <FieldMessages description={description} error={error}/>
  </ComboBox>;
}
