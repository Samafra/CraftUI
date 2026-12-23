import {createServer} from "node:http";
import type {Server,ServerResponse} from "node:http";
import type {Customer} from "../src/domain/customer";
import {isCustomerId} from "../src/domain/customer";
import {demoCustomers} from "./fixtures";
import {parseCustomerQuery,queryCustomers} from "./customerQuery";

function json(response:ServerResponse,status:number,value:unknown){
  response.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
  response.end(JSON.stringify(value));
}
function error(response:ServerResponse,status:number,code:string,message:string){
  json(response,status,{code,message});
}
/** A genuine HTTP listener, read-only until H.3. All latency/fixtures stay on the server.
 * A per-request demo header can deliberately fail a read without affecting other requests. */
export function createCustomerServer(records:readonly Customer[]=demoCustomers,delayMs=250):Server{
  return createServer((request,response)=>{
    let url:URL;
    try{url=new URL(request.url??"/","http://127.0.0.1");}
    catch{error(response,400,"invalid_query","Invalid request URL");return;}
    const list=url.pathname==="/api/customers";
    const detail=/^\/api\/customers\/([^/]+)$/.exec(url.pathname);
    if(!list&&!detail){error(response,404,"not_found","Unknown endpoint");return;}
    if(request.method!=="GET"){
      response.setHeader("Allow","GET");error(response,405,"method_not_allowed","Read-only service");return;
    }
    const query=list?parseCustomerQuery(url.searchParams):null;
    let id:string|undefined;
    if(detail){
      try{id=decodeURIComponent(detail[1]);}catch{/* invalid escape */}
    }
    if((list&&!query)||(detail&&(!isCustomerId(id)||url.searchParams.size>0))){
      error(response,400,"invalid_query","Invalid query or customer id");return;
    }
    const timer=setTimeout(()=>{
      if(response.destroyed)return;
      if(request.headers["x-craftui-demo-failure"]==="1"){
        error(response,500,"demo_failure","Simulated service failure");return;
      }
      if(query){json(response,200,queryCustomers(records,query));return;}
      const customer=records.find(row=>row.id===id);
      if(!customer){error(response,404,"customer_not_found","Customer not found");return;}
      json(response,200,customer);
    },delayMs);
    response.once("close",()=>clearTimeout(timer));
  });
}
export async function startCustomerServer(records?:readonly Customer[],delayMs?:number){
  const server=createCustomerServer(records,delayMs);
  await new Promise<void>((resolve,reject)=>{
    server.once("error",reject);
    server.listen(0,"127.0.0.1",()=>{server.removeListener("error",reject);resolve();});
  });
  server.unref();
  const address=server.address();
  if(!address||typeof address==="string"){server.close();throw new Error("Cannot determine service port");}
  return {server,origin:"http://127.0.0.1:"+address.port,
    close:()=>{server.close();server.closeAllConnections();}};
}
