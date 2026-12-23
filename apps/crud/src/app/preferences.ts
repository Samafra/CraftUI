import {isCraftThemeMode} from "@craftui/theme";
import type {CraftThemeMode} from "@craftui/theme";
export const locales=["es-ES","ca-ES","en-US"] as const;
export type AppLocale=typeof locales[number];
export function isAppLocale(value:unknown):value is AppLocale {
  return locales.some(locale=>locale===value);
}
function stored(key:string):string|null {
  try{return localStorage.getItem("craftui.crud."+key);}catch{return null;}
}
export function savePreference(key:"theme"|"locale",value:string){
  try{localStorage.setItem("craftui.crud."+key,value);}catch{/* Preferences remain usable this session. */}
}
export function readTheme():CraftThemeMode{
  const value=stored("theme");
  return isCraftThemeMode(value)?value:"system";
}
export function readLocale():AppLocale{
  const value=stored("locale");
  return isAppLocale(value)?value:"es-ES";
}
