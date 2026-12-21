import { I18nProvider } from "react-aria-components";
import type { ReactNode } from "react";

export interface CraftProviderProps {
  children: ReactNode;
  locale?: string;
}
/** Locale boundary; A.2 retains Spanish labels until the i18n phase. */
export function CraftProvider({children, locale = "es-ES"}: CraftProviderProps) {
  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}
