import {useCraftI18n} from "../i18n.js";
import {Button,ListBox,ListBoxItem,Popover,SelectValue,Text} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {Ref} from "react";
import type {CraftFieldProps} from "./fieldParts.js";

export interface CraftOption {id:string;label:string;disabled?:boolean;description?:string}
export interface CraftSelectorProps extends Omit<CraftFieldProps,"readOnly"> {
  options:readonly CraftOption[];
  placeholder?:string;
  emptyLabel?:string;
}
export interface CraftClearableSelectorProps extends CraftSelectorProps {
  clearable?:boolean;
  clearLabel?:string;
}

/** Shared collection; React Aria implements selection, keyboard and disabled keys. */
export function SelectorOptions({options,emptyLabel}:{options:readonly CraftOption[];emptyLabel:string}) {
  const {locale}=useCraftI18n();
  return <Popover lang={locale} className="craft-popover craft-selector-popover">
    <ListBox className="craft-listbox craft-selector-listbox" items={options}
      renderEmptyState={()=><div className="craft-selector-empty">{emptyLabel}</div>}>
      {option=><ListBoxItem id={option.id} textValue={option.label} isDisabled={option.disabled} className="craft-option">
        {({isSelected})=><>
          <span className="craft-option-text">
            <Text slot="label">{option.label}</Text>
            {option.description && <Text slot="description" className="craft-option-description">{option.description}</Text>}
          </span>
          {isSelected && <CraftIcon name="check" size={16}/>}
        </>}
      </ListBoxItem>}
    </ListBox>
  </Popover>;
}
/** Keep the optional clear button outside the trigger; null slot avoids inheriting its ARIA props. */
export function SelectorTrigger({buttonRef,clearable,clearLabel,onClear,clearDisabled}:{
  buttonRef:Ref<HTMLButtonElement>;clearable:boolean;clearLabel:string;onClear:()=>void;clearDisabled:boolean;
}) {
  return <div className="craft-input-action-group" data-action={clearable}>
    <Button ref={buttonRef} className="craft-control craft-select-trigger">
      <SelectValue className="craft-select-value">{({selectedText,isPlaceholder,defaultChildren})=>isPlaceholder?defaultChildren:selectedText}</SelectValue>
      <CraftIcon name="chevron-down" size={16}/>
    </Button>
    {clearable && <Button slot={null} type="button" className="craft-input-action" aria-label={clearLabel}
      isDisabled={clearDisabled} onPress={onClear}><CraftIcon name="close" size={18}/></Button>}
  </div>;
}
