import {writeFile} from "node:fs/promises";
import {craftLightTheme, craftDarkTheme, craftThemeAttribute} from "./dist/index.js";

// Only namespaced variables are emitted. No host reset or color-scheme side effects.
const rule = (selector, tokens) => `${selector} {\n${Object.entries(tokens).map(([name,value])=>`  ${name}: ${value};`).join("\n")}\n}\n`;
const dark = Object.fromEntries(Object.entries(craftDarkTheme).filter(([key,value])=>craftLightTheme[key]!==value));
const css = rule(":root",craftLightTheme)
  + rule(`:root[${craftThemeAttribute}="dark"]`,dark)
  + `@media (prefers-color-scheme: dark) {\n${rule(`:root[${craftThemeAttribute}="system"]`,dark)}}\n`;
await writeFile(new URL("./dist/styles.css", import.meta.url), css);
