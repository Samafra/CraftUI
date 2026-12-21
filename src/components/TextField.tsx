import { FieldError, Input, Label, Text, TextField } from "react-aria-components";

export interface CraftTextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  name?: string;
}

export function CraftTextField({ label, value, onChange, description, error, required, disabled, placeholder, name }: CraftTextFieldProps) {
  return (
    <TextField className="craft-field" value={value} onChange={onChange}
      isRequired={required} isDisabled={disabled} isInvalid={Boolean(error)} name={name}>
      <Label className="craft-label">{label}{required && <span aria-hidden="true"> *</span>}</Label>
      <Input className="craft-control" placeholder={placeholder} />
      {description && <Text slot="description" className="craft-description">{description}</Text>}
      <FieldError className="craft-error">{error}</FieldError>
    </TextField>
  );
}
