import type {Customer,CustomerInput,CustomerFieldErrors,CustomerStatus} from "../domain/customer";

export type CustomerSortColumn="name"|"email"|"status"|"registrationDate"|"creditLimit";
export interface CustomerQuery {
  page:number;
  pageSize:number;
  search:string;
  status:CustomerStatus|null;
  sort:{columnId:CustomerSortColumn;direction:"ascending"|"descending"}|null;
}
export interface CustomerPage {
  rows:readonly Customer[];
  /** Filtered count before slicing, not rows.length. */
  totalItems:number;
}
export interface CustomerServiceError {
  code:string;
  message:string;
  fieldErrors?:CustomerFieldErrors;
}
/** HTTP implementation: reads H.2, create/update H.3, remove H.4.
 * Reads are cancellable; cancellation of a write cannot guarantee rollback. */
export interface CustomerService {
  list(query:CustomerQuery,signal:AbortSignal):Promise<CustomerPage>;
  get(id:string,signal:AbortSignal):Promise<Customer>;
  create(input:CustomerInput):Promise<Customer>;
  update(id:string,input:CustomerInput):Promise<Customer>;
  remove(id:string):Promise<void>;
}
export const initialCustomerQuery:Readonly<CustomerQuery>={
  page:1,pageSize:10,search:"",status:null,sort:null
};

export function isSortColumn(value:unknown):value is CustomerSortColumn{
  return value==="name"||value==="email"||value==="status"||value==="registrationDate"||value==="creditLimit";
}
export type CustomerReader=Pick<CustomerService,"list"|"get">;
export type CustomerWriter=Pick<CustomerService,"create"|"update"|"remove">;
