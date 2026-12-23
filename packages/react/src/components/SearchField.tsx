import {useCraftI18n} from "../i18n.js";
import {Button,Input,SearchField} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import {FieldLabel,FieldMessages,fieldProps} from "./fieldParts.js";
import type {CraftTextValueProps} from "./fieldParts.js";

export interface CraftSearchFieldProps extends CraftTextValueProps {
  /** Enter submits the query to this callback instead of submitting an enclosing HTML form. */
  onSearch?:(value:string)=>void;
  onClear?:()=>void;
  clearLabel?:string;
}
export function CraftSearchField(props:CraftSearchFieldProps) {
  const {t}=useCraftI18n();
  const {label,value,onChange,required,description,error,placeholder,minLength,maxLength,autoComplete,
    onSearch,onClear,clearLabel=t("clearSearch")}=props;
  const hasValue=value.length>0;
  return <SearchField {...fieldProps(props)} value={value} onChange={onChange} onSubmit={onSearch}
    onClear={onClear} autoComplete={autoComplete} minLength={minLength} maxLength={maxLength}>
    <FieldLabel label={label} required={required}/>
    <div className="craft-input-action-group craft-search-group" data-action={hasValue}>
      <CraftIcon name="search" size={18} className="craft-search-icon"/>
      <Input className="craft-control craft-search-input" placeholder={placeholder}/>
      {hasValue && <Button slot="clear" type="button" className="craft-input-action" aria-label={clearLabel}>
        <CraftIcon name="close" size={18}/>
      </Button>}
    </div>
    <FieldMessages description={description} error={error}/>
  </SearchField>;
}
