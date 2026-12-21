import { createRoot } from "react-dom/client";
import { I18nProvider } from "react-aria-components";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <I18nProvider locale="es-ES"><App /></I18nProvider>,
);
