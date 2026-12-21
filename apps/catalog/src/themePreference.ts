import {applyCraftTheme, isCraftThemeMode} from "@craftui/theme";
import type {CraftThemeMode} from "@craftui/theme";

const storageKey = "craftui.catalog.theme";
export function readThemePreference(): CraftThemeMode {
  try {
    const saved = localStorage.getItem(storageKey);
    if (isCraftThemeMode(saved)) return saved;
  } catch { /* Storage restrictions should not prevent using the catalog. */ }
  return "system";
}
export function updateThemePreference(mode: CraftThemeMode) {
  applyCraftTheme(mode);
  try { localStorage.setItem(storageKey,mode); } catch { /* Session still works. */ }
}
