import {FieldError, Label, Text} from "react-aria-components";

/** Common contract, independent of the interaction engine. */
export interface CraftFieldProps {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  name?: string;
  id?: string;
  className?: string;
}
export interface CraftTextValueProps extends CraftFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
}
export function RequiredMark({required}:{required?:boolean}) {
  return required ? <span aria-hidden="true"> *</span> : null;
}
export function FieldLabel({label,required}:Pick<CraftFieldProps,"label"|"required">) {
  return <Label className="craft-label">{label}<RequiredMark required={required}/></Label>;
}
export function FieldMessages({description,error}:Pick<CraftFieldProps,"description"|"error">) {
  return <>
    {description && <Text slot="description" className="craft-description">{description}</Text>}
    <FieldError className="craft-error">{error}</FieldError>
  </>;
}
/** Pass semantic options to React Aria consistently for each field. */
export function fieldProps({id,className,name,required,disabled,readOnly,error}:CraftFieldProps) {
  return {id,name,isRequired:required,isDisabled:disabled,isReadOnly:readOnly,isInvalid:error?true:undefined,
    className:"craft-field"+(className?" "+className:"")};
}
