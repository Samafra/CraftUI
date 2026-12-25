import {createServer} from "node:http";
import type {IncomingMessage,Server,ServerResponse} from "node:http";
import type {Customer,CustomerInput} from "../src/domain/customer";
import {isCustomerId,normalizeCustomer,validateCustomer} from "../src/domain/customer";
import {demoCustomers} from "./fixtures";
import {parseCustomerQuery,queryCustomers} from "./customerQuery";

function json(response:ServerResponse,status:number,value:unknown){
  response.writeHead(status,{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
  response.end(JSON.stringify(value));
}
function error(response:ServerResponse,status:number,code:string,message:string){
  json(response,status,{code,message});
}
/** Bound the JSON body without retaining unbounded data. Only domain fields
 * are accepted: ids are assigned by the server, or taken from the URL. */
async function readInput(request:IncomingMessage):Promise<CustomerInput|null>{
  if(request.headers["content-type"]?.split(";")[0].trim().toLowerCase()!=="application/json"){
    request.resume();return null;
  }
  const chunks:Buffer[]=[];let size=0;
  try{
    for await(const chunk of request){
      const buffer=Buffer.from(chunk);size+=buffer.length;
      if(size<=16_384)chunks.push(buffer);
      else if(chunks.length)chunks.length=0;
    }
    if(size>16_384)return null;
    const value:unknown=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(chunks)));
    if(typeof value!=="object"||value===null||Array.isArray(value))return null;
    const v=value as Record<string,unknown>;
    if(Object.keys(v).length!==5||typeof v.name!=="string"||typeof v.email!=="string"||
      (v.status!=="active"&&v.status!=="inactive")||typeof v.registrationDate!=="string"||
      (v.creditLimit!==null&&typeof v.creditLimit!=="number"))return null;
    return normalizeCustomer({name:v.name,email:v.email,status:v.status,registrationDate:v.registrationDate,creditLimit:v.creditLimit});
  }catch{return null;}
}
/** Each listener owns its mutable demo store; restarting restores the fixtures.
 * The check and mutation run synchronously together after body/latency awaits. */
export function createCustomerServer(records:readonly Customer[]=demoCustomers,delayMs=250):Server{
  const rows=records.map(row=>({...row}));
  // Reserve every issued id for this server session; a removed id must never
  // point at an unrelated record if a stale detail link or DELETE is retried.
  const issuedIds=new Set(rows.map(row=>row.id));
  let sequence=1;
  return createServer(async(request,response)=>{
    let url:URL;
    try{url=new URL(request.url??"/","http://127.0.0.1");}
    catch{error(response,400,"invalid_query","Invalid request URL");return;}
    const list=url.pathname==="/api/customers";
    const detail=/^\/api\/customers\/([^/]+)$/.exec(url.pathname);
    if(!list&&!detail){error(response,404,"not_found","Unknown endpoint");return;}
    const reading=request.method==="GET";
    const creating=list&&request.method==="POST",updating=Boolean(detail)&&request.method==="PUT";
    const removing=Boolean(detail)&&request.method==="DELETE";
    if(!reading&&!creating&&!updating&&!removing){
      response.setHeader("Allow",list?"GET, POST":"GET, PUT, DELETE");
      error(response,405,"method_not_allowed","Unsupported method");return;
    }
    const query=list&&reading?parseCustomerQuery(url.searchParams):null;
    let id:string|undefined;
    if(detail){
      try{id=decodeURIComponent(detail[1]);}catch{/* invalid escape */}
    }
    if((list&&reading&&!query)||((!reading||detail)&&url.searchParams.size>0)||(detail&&!isCustomerId(id))){
      error(response,400,"invalid_query","Invalid query or customer id");return;
    }
    if(removing&&(request.headers["transfer-encoding"]||
      (request.headers["content-length"]!==undefined&&request.headers["content-length"]!=="0"))){
      request.resume();error(response,400,"invalid_input","DELETE does not accept a body");return;
    }
    const input=creating||updating?await readInput(request):null;
    if(response.destroyed)return;
    const timer=setTimeout(()=>{
      if(response.destroyed)return;
      if(request.headers["x-craftui-demo-failure"]==="1"){
        error(response,500,"demo_failure","Simulated service failure");return;
      }
      if(query){json(response,200,queryCustomers(rows,query));return;}
      const index=rows.findIndex(row=>row.id===id);
      if(!creating&&index<0){error(response,404,"customer_not_found","Customer not found");return;}
      if(reading){json(response,200,rows[index]);return;}
      if(removing){
        rows.splice(index,1);
        response.writeHead(204,{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"});
        response.end();return;
      }
      if(!input){error(response,400,"invalid_input","Invalid JSON customer input");return;}
      const fieldErrors=validateCustomer(input);
      if(Object.keys(fieldErrors).length){
        json(response,400,{code:"validation_failed",message:"Invalid customer fields",fieldErrors});return;
      }
      if(rows.some((row,i)=>i!==index&&row.email.toLowerCase()===input.email.toLowerCase())){
        json(response,409,{code:"email_conflict",message:"Email already exists",fieldErrors:{email:"email_conflict"}});return;
      }
      if(creating){
        let nextId:string;
        do{nextId="c"+String(sequence++).padStart(3,"0");}while(issuedIds.has(nextId));
        issuedIds.add(nextId);
        const customer={...input,id:nextId};
        rows.push(customer);response.setHeader("Location","/api/customers/"+nextId);
        json(response,201,customer);
      }else{
        const customer={...input,id:rows[index].id};
        rows[index]=customer;json(response,200,customer);
      }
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
