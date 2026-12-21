import {NumberFieldBase} from "./numberFieldBase.js";
import type {CraftNumberFieldProps} from "./NumberField.js";

export interface CraftCurrencyFieldProps extends Omit<CraftNumberFieldProps,"formatOptions"> {
  /** ISO 4217 currency code. No conversion between currencies is performed. */
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  useGrouping?: boolean;
  /** Override the currency's standard fraction digits, if required. */
  fractionDigits?: number;
}
export function CraftCurrencyField({currency="EUR",currencyDisplay="symbol",useGrouping=true,
  fractionDigits,step,hideSteppers=true,...props}:CraftCurrencyFieldProps) {
  // Intl resolves each currency's standard decimal precision (JPY 0, EUR 2, KWD 3).
  // Keep the numeric value in major units; formatting is handled by the provider's locale.
  const digits=fractionDigits ?? new Intl.NumberFormat("en",{style:"currency",currency}).resolvedOptions().maximumFractionDigits ?? 2;
  return <NumberFieldBase {...props} step={step ?? Math.pow(10,-digits)} hideSteppers={hideSteppers}
    formatOptions={{style:"currency",currency,currencyDisplay,useGrouping,minimumFractionDigits:digits,maximumFractionDigits:digits}}/>;
}
