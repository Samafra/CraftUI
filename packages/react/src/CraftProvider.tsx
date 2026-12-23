import { I18nProvider } from "react-aria-components";
import { useMemo } from "react";
import type { ReactNode } from "react";
import {CraftI18nContext,createCraftI18n} from "./i18n.js";
import type {CraftMessageOverrides} from "./i18n.js";

export interface CraftProviderProps {
  children: ReactNode;
  locale?: string;
  /** Partial consumer dictionary, scoped to this provider; explicit component props still win. */
  messages?: CraftMessageOverrides;
}
/** Both interaction engine and CraftUI use the same normalized regional locale. */
export function CraftProvider({children,locale="es-ES",messages}:CraftProviderProps) {
  const i18n=useMemo(()=>createCraftI18n(locale,messages),[locale,messages]);
  return <CraftI18nContext.Provider value={i18n}>
    <I18nProvider locale={i18n.locale}>{children}</I18nProvider>
  </CraftI18nContext.Provider>;
}
