import type {CustomerQuery} from "../services/customerService";
import {initialCustomerQuery} from "../services/customerService";
import {createHttpCustomerReader,customerReader} from "../services/httpCustomerReader";
import type {CraftRemoteTableQuery} from "@craftui/react";
import {isSortColumn} from "../services/customerService";

export interface ListRequest {query:CustomerQuery;fail:boolean}
export function loadCustomers(request:ListRequest,signal:AbortSignal){
  return (request.fail?createHttpCustomerReader("/api/customers",true):customerReader).list(request.query,signal);
}
export function loadCustomer(request:{id:string},signal:AbortSignal){
  return customerReader.get(request.id,signal);
}
export async function loadSummary(_request:object,signal:AbortSignal){
  const [all,active,inactive]=await Promise.all([null,"active","inactive"].map(status=>
    customerReader.list({...initialCustomerQuery,pageSize:1,status:status==="active"||status==="inactive"?status:null},signal)));
  return {total:all.totalItems,active:active.totalItems,inactive:inactive.totalItems};
}
export function toTableQuery(query:CustomerQuery):CraftRemoteTableQuery{
  return {page:query.page,pageSize:query.pageSize,search:query.search,filters:{status:query.status},sort:query.sort};
}
export function fromTableQuery(query:CraftRemoteTableQuery):CustomerQuery{
  const status=query.filters.status;
  return {page:query.page,pageSize:query.pageSize,search:query.search.slice(0,120),
    status:status==="active"||status==="inactive"?status:null,
    sort:query.sort&&isSortColumn(query.sort.columnId)?{columnId:query.sort.columnId,direction:query.sort.direction}:null};
}
