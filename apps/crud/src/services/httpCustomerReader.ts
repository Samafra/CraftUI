import {isCustomerId,validateCustomer} from "../domain/customer";
import type {Customer} from "../domain/customer";
import type {CustomerPage,CustomerQuery,CustomerReader} from "./customerService";

function object(value:unknown):value is Record<string,unknown>{
  return typeof value==="object"&&value!==null&&!Array.isArray(value);
}
export class CustomerHttpError extends Error{
  constructor(public readonly status:number,public readonly code:string){super(code);}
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
export function createHttpCustomerReader(base="/api/customers",fail=false):CustomerReader{
  async function getJson(url:string,signal:AbortSignal):Promise<unknown>{
    const response=await fetch(url,{signal,headers:{Accept:"application/json",...(fail?{"X-CraftUI-demo-failure":"1"}:{})}});
    if(!response.ok){
      // Don't expose the server message or stack to the interface.
      throw new CustomerHttpError(response.status,response.status===404?"customer_not_found":"http_error");
    }
    try{return await response.json();}catch(error){
      if(signal.aborted)throw error;
      return invalidResponse();
    }
  }
  return {
    async list(query,signal){return decodePage(await getJson(base+"?"+serializeQuery(query),signal),query);},
    async get(id,signal){
      if(!isCustomerId(id))throw new CustomerHttpError(400,"invalid_id");
      const customer=decodeCustomer(await getJson(base+"/"+encodeURIComponent(id),signal));
      if(customer.id!==id)return invalidResponse();
      return customer;
    }
  };
}
export const customerReader=createHttpCustomerReader();
