import { Button, Label, ListBox, ListBoxItem, Popover, Select, SelectValue } from "react-aria-components";
import { ChevronDown, Check } from "lucide-react";

export interface CraftOption { id: string; label: string; disabled?: boolean }
export interface CraftSelectProps {
  label: string;
  options: readonly CraftOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function CraftSelect({ label, options, value, onChange, placeholder = "Seleccionar", disabled }: CraftSelectProps) {
  return (
    <Select className="craft-field" selectedKey={value} onSelectionChange={(key) => onChange(key === null ? null : String(key))}
      isDisabled={disabled} placeholder={placeholder}>
      <Label className="craft-label">{label}</Label>
      <Button className="craft-control craft-select-trigger">
        <SelectValue/><ChevronDown size={16} aria-hidden="true"/>
      </Button>
      <Popover className="craft-popover">
        <ListBox className="craft-listbox" items={options}>
          {(option) => (
            <ListBoxItem id={option.id} textValue={option.label} isDisabled={option.disabled} className="craft-option">
              {({isSelected}) => <>{option.label}{isSelected && <Check size={16} aria-hidden="true"/>}</>}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </Select>
  );
}
