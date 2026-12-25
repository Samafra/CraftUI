// The compiler owns this module; the server from H.4 is reused unchanged.
export interface Customer {
  id:string;
  name:string;
  email:string;
}
export interface CustomerPage {
  rows:Customer[];
  totalItems:number;
}
function isCustomer(value:unknown):value is Customer{
  return typeof value==="object"&&value!==null&&
    "id" in value&&typeof value.id==="string"&&
    "name" in value&&typeof value.name==="string"&&
    "email" in value&&typeof value.email==="string";
}
export async function listCustomers(signal:AbortSignal):Promise<CustomerPage>{
  const response=await fetch("/api/customers?page=1&pageSize=5",{signal,headers:{Accept:"application/json"}});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const data:unknown=await response.json();
  if(typeof data!=="object"||data===null||!("rows" in data)||!Array.isArray(data.rows)||
    !data.rows.every(isCustomer)||!("totalItems" in data)||typeof data.totalItems!=="number"||
    !Number.isSafeInteger(data.totalItems)||data.totalItems<data.rows.length)
    throw new Error("Respuesta inválida");
  return {rows:data.rows,totalItems:data.totalItems};
}
