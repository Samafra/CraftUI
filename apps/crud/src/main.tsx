import {createRoot} from "react-dom/client";
import {applyCraftTheme} from "@craftui/theme";
import "@craftui/theme/styles.css";
import "@craftui/react/styles.css";
import {App} from "./app/App";
import {readTheme} from "./app/preferences";
import "./styles.css";

applyCraftTheme(readTheme());
const root=document.getElementById("root");
if(!root)throw new Error("Missing root");
createRoot(root).render(<App/>);
