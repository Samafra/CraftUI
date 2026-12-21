import { createRoot } from "react-dom/client";
import { CraftProvider } from "@craftui/react";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <CraftProvider locale="es-ES"><App /></CraftProvider>,
);
