import {createContext,useContext} from "react";
import {parseDate} from "@internationalized/date";
import {es,en,ca} from "./messages.js";
import type {CraftMessageKey,CraftMessages} from "./messages.js";

export type {CraftMessageKey,CraftMessages} from "./messages.js";
export type CraftMessageOverrides=Partial<CraftMessages>;
export interface CraftI18n {
  /** Canonical regional locale used for formatting. */
  locale:string;
  /** Language of the built-in dictionary; unsupported languages fall back to Spanish. */
  language:"es"|"en"|"ca";
  t:(key:CraftMessageKey,values?:Readonly<Record<string,string|number>>)=>string;
  formatNumber:(value:number,options?:Intl.NumberFormatOptions)=>string;
  formatCurrency:(value:number,currency:string,options?:Omit<Intl.NumberFormatOptions,"style"|"currency">)=>string;
  /** ISO Gregorian date only, independent of the browser's time zone. */
  formatDate:(value:string,options?:Omit<Intl.DateTimeFormatOptions,"timeZone">)=>string;
}
export function normalizeCraftLocale(locale:string):string {
  try {
    const canonical=Intl.getCanonicalLocales(locale)[0];
    return canonical&&Intl.NumberFormat.supportedLocalesOf([canonical]).length?canonical:"es-ES";
  } catch {return "es-ES";}
}
export function createCraftI18n(requestedLocale="es-ES",overrides?:CraftMessageOverrides):CraftI18n {
  const locale=normalizeCraftLocale(requestedLocale);
  const primary=locale.split("-")[0];
  const language=primary==="en"||primary==="ca"?primary:"es";
  const messages=language==="en"?en:language==="ca"?ca:es;
  return {locale,language,
    // Interpolate once only, never interpret values as templates or markup.
    t:(key,values)=> (overrides?.[key]??messages[key]).replace(/\{(\w+)\}/g,(match,name)=>
      values&&Object.prototype.hasOwnProperty.call(values,name)?String(values[name]):match),
    formatNumber:(value,options)=>new Intl.NumberFormat(locale,options).format(value),
    formatCurrency:(value,currency,options)=>new Intl.NumberFormat(locale,{...options,style:"currency",currency}).format(value),
    formatDate:(value,options)=>new Intl.DateTimeFormat(locale,{...(options??{dateStyle:"medium"}),timeZone:"UTC"}).format(parseDate(value).toDate("UTC")),
  };
}
export const CraftI18nContext=createContext<CraftI18n>(createCraftI18n());
export function useCraftI18n():CraftI18n {return useContext(CraftI18nContext);}
