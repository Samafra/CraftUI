// Valores iniciales A.1. Se formalizarán en la fase B.
export const craftTokens = {
  "--craft-color-primary": "#216761",
  "--craft-color-primary-hover": "#194f4b",
  "--craft-color-ink": "#203331",
  "--craft-color-muted": "#526461",
  "--craft-color-line": "#798e87",
  "--craft-color-surface": "#fff",
  "--craft-color-soft": "#e9f2ed",
  "--craft-color-danger": "#a53c39",
  "--craft-color-focus": "#236bc2",
  "--craft-radius-control": "6px",
  "--craft-font-family": "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
} as const;
export type CraftTokenName = keyof typeof craftTokens;
