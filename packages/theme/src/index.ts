import { craftTokens, craftDarkTokens } from "@craftui/tokens";

export const craftLightTheme = craftTokens;
export const craftDarkTheme = craftDarkTokens;
export type CraftThemeMode = "light" | "dark" | "system";
export const craftThemeAttribute = "data-craft-theme";

export function isCraftThemeMode(value: unknown): value is CraftThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * Apply a document-level theme. CSS follows the OS in system mode.
 * Server imports are safe; callers decide how to persist a preference.
 * The document root is intentional: React Aria overlays use portals.
 */
export function applyCraftTheme(mode: CraftThemeMode, root?: HTMLElement): void {
  if (!isCraftThemeMode(mode)) throw new TypeError("Modo de tema CraftUI no válido");
  const target = root ?? (typeof document !== "undefined" ? document.documentElement : undefined);
  target?.setAttribute(craftThemeAttribute, mode);
}
