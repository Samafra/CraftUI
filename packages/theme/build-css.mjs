import {writeFile} from "node:fs/promises";
import {craftLightTheme} from "./dist/index.js";
const declarations = Object.entries(craftLightTheme).map(([name,value]) => `  ${name}: ${value};`).join("\n");
await writeFile(new URL("./dist/styles.css", import.meta.url), `:root {\n${declarations}\n}\n`);
