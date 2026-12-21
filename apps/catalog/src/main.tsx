import { createRoot } from "react-dom/client";
import { CraftProvider } from "@craftui/react";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";
import { App } from "./App";
import {applyCraftTheme} from "@craftui/theme";
import {readThemePreference} from "./themePreference";
import "./styles.css";

applyCraftTheme(readThemePreference());
createRoot(document.getElementById("root")!).render(
  <CraftProvider locale="es-ES"><App /></CraftProvider>,
);
