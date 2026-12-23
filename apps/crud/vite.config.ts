import {defineConfig} from "vite";
import type {UserConfig} from "vite";
import {startCustomerServer} from "./server/http";
export default defineConfig(async ({command}):Promise<UserConfig>=>{
  const backend=command==="serve"?await startCustomerServer():undefined;
  const proxy=backend?{"/api":{target:backend.origin}}:undefined;
  return {
    server:{host:"127.0.0.1",port:5174,strictPort:true,proxy},
    preview:{host:"127.0.0.1",port:5174,strictPort:true,proxy},
    plugins:backend?[{
      name:"craftui-demo-http",
      configureServer(server){server.httpServer?.once("close",backend.close);},
      configurePreviewServer(server){server.httpServer.once("close",backend.close);}
    }]:[],
    build:{target:["es2022","safari15.6"]}
  };
});
