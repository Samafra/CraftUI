import {defineConfig} from "vite";
import {fileURLToPath} from "node:url";
import {compilerCheckout} from "../../scripts/craftscript-path.mjs";
import {startCustomerServer} from "../../apps/crud/server/http.ts";

const root=fileURLToPath(new URL(".",import.meta.url));
export default defineConfig(async ({command})=>{
  const checkout=compilerCheckout();
  const {craftscriptVite}=await import(checkout.module("vite.js"));
  const backend=command==="serve"?await startCustomerServer():undefined;
  const proxy=backend?{"/api":{target:backend.origin}}:undefined;
  return {
    root,plugins:[craftscriptVite(),...(backend?[{
      name:"craftui-probe-http",
      configureServer(server){server.httpServer?.once("close",backend.close);},
      configurePreviewServer(server){server.httpServer.once("close",backend.close);}
    }]:[])],
    server:{host:"127.0.0.1",port:5175,strictPort:true,proxy},
    preview:{host:"127.0.0.1",port:5175,strictPort:true,proxy},
    optimizeDeps:{include:["react","react-dom/client","@craftui/react","@craftui/theme"]},
    build:{target:["es2022","safari15.6"],sourcemap:true}
  };
});
