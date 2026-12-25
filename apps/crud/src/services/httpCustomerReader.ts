import {isCustomerId,validateCustomer} from "../domain/customer";
import type {Customer,CustomerInput,CustomerFieldErrors} from "../domain/customer";
import type {CustomerPage,CustomerQuery,CustomerService} from "./customerService";

function object(value:unknown):value is Record<string,unknown>{
  return typeof value==="object"&&value!==null&&!Array.isArray(value);
}
export class CustomerHttpError extends Error{
  constructor(public readonly status:number,public readonly code:string,public readonly fieldErrors:CustomerFieldErrors={}){super(code);}
}
function invalidResponse():never{throw new CustomerHttpError(0,"invalid_response");}
export function decodeCustomer(value:unknown):Customer{
  if(!object(value)||!isCustomerId(value.id)||typeof value.name!=="string"||
    typeof value.email!=="string"||(value.status!=="active"&&value.status!=="inactive")||
    typeof value.registrationDate!=="string"||(value.creditLimit!==null&&typeof value.creditLimit!=="number"))return invalidResponse();
  const customer:Customer={id:value.id,name:value.name,email:value.email,status:value.status,
    registrationDate:value.registrationDate,creditLimit:value.creditLimit};
  if(Object.keys(validateCustomer(customer)).length)return invalidResponse();
  return customer;
}
export function decodePage(value:unknown,query:CustomerQuery):CustomerPage{
  if(!object(value)||!Array.isArray(value.rows)||typeof value.totalItems!=="number"||
    !Number.isSafeInteger(value.totalItems)||value.totalItems<0)return invalidResponse();
  const total=value.totalItems;
  // Exact page size, including a valid out-of-range empty page, is part of the service contract.
  const length=Math.min(query.pageSize,Math.max(0,total-(query.page-1)*query.pageSize));
  if(value.rows.length!==length)return invalidResponse();
  const rows=value.rows.map(decodeCustomer);
  if(new Set(rows.map(row=>row.id)).size!==rows.length)return invalidResponse();
  return {rows,totalItems:total};
}
export function serializeQuery(query:CustomerQuery):string{
  const params=new URLSearchParams({page:String(query.page),pageSize:String(query.pageSize),search:query.search});
  if(query.status)params.set("status",query.status);
  if(query.sort){params.set("sortColumn",query.sort.columnId);params.set("sortDirection",query.sort.direction);}
  return params.toString();
}
// Allow only known field/code pairs; never render arbitrary server messages.
const fieldCodes={name:["invalid_name"],email:["invalid_email","email_conflict"],status:["invalid_status"],
  registrationDate:["invalid_date"],creditLimit:["invalid_credit_limit"]} as const;
function safeFieldErrors(body:unknown):CustomerFieldErrors{
  const errors:CustomerFieldErrors={};
  if(object(body)&&object(body.fieldErrors)){
    for(const key of Object.keys(fieldCodes) as Array<keyof CustomerInput>){
      const value=body.fieldErrors[key];
      if(typeof value==="string"&&(fieldCodes[key] as readonly string[]).includes(value))errors[key]=value;
    }
  }
  return errors;
}
export function createHttpCustomerReader(base="/api/customers",fail=false):CustomerService{
  async function request(url:string,init:RequestInit,expected:number):Promise<Response>{
    const response=await fetch(url,{...init,headers:{Accept:"application/json",...init.headers,...(fail?{"X-CraftUI-demo-failure":"1"}:{})}});
    if(!response.ok){
      let fields:CustomerFieldErrors={};
      if(response.status===400||response.status===409){
        try{fields=safeFieldErrors(await response.json());}catch{/* No safe field errors available. */}
      }
      throw new CustomerHttpError(response.status,response.status===404?"customer_not_found":"http_error",fields);
    }
    if(response.status!==expected)return invalidResponse();
    return response;
  }
  async function requestJson(url:string,init:RequestInit,expected:number):Promise<unknown>{
    const response=await request(url,init,expected);
    try{return await response.json();}catch(error){
      if(init.signal?.aborted)throw error;
      return invalidResponse();
    }
  }
  async function write(method:"POST"|"PUT",input:CustomerInput,id?:string){
    if(id!==undefined&&!isCustomerId(id))throw new CustomerHttpError(400,"invalid_id");
    const customer=decodeCustomer(await requestJson(id===undefined?base:base+"/"+encodeURIComponent(id),
      {method,headers:{"Content-Type":"application/json"},body:JSON.stringify(input)},method==="POST"?201:200));
    if(id!==undefined&&customer.id!==id)return invalidResponse();
    return customer;
  }
  return {
    async list(query,signal){return decodePage(await requestJson(base+"?"+serializeQuery(query),{signal},200),query);},
    async get(id,signal){
      if(!isCustomerId(id))throw new CustomerHttpError(400,"invalid_id");
      const customer=decodeCustomer(await requestJson(base+"/"+encodeURIComponent(id),{signal},200));
      if(customer.id!==id)return invalidResponse();
      return customer;
    },
    create:input=>write("POST",input),
    update:(id,input)=>write("PUT",input,id),
    async remove(id){
      if(!isCustomerId(id))throw new CustomerHttpError(400,"invalid_id");
      // 204 contains no JSON. Other success statuses are not the DELETE contract.
      await request(base+"/"+encodeURIComponent(id),{method:"DELETE"},204);
    }
  };
}
export const customerReader=createHttpCustomerReader();
