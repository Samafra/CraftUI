// @vitest-environment node
import {afterEach,expect,it} from "vitest";
import {startCustomerServer} from "../apps/crud/server/http";
import {parseCustomerQuery,queryCustomers} from "../apps/crud/server/customerQuery";
import {demoCustomers} from "../apps/crud/server/fixtures";
import {createHttpCustomerReader,decodeCustomer,decodePage,serializeQuery} from "../apps/crud/src/services/httpCustomerReader";
import {initialCustomerQuery} from "../apps/crud/src/services/customerService";
import {fromTableQuery,toTableQuery} from "../apps/crud/src/features/customerRead";

const closes:Array<()=>void>=[];
afterEach(()=>{while(closes.length)closes.pop()?.();});
async function service(delay=0){
  const backend=await startCustomerServer(undefined,delay);closes.push(backend.close);
  return backend.origin+"/api/customers";
}
const initial={...initialCustomerQuery,pageSize:5};
it("valida consultas HTTP y conserva el contrato de consulta atómica",()=>{
  const q={...initial,status:"active" as const,search:"Álvaro",sort:{columnId:"name" as const,direction:"descending" as const}};
  expect(parseCustomerQuery(new URLSearchParams(serializeQuery(q)))).toEqual(q);
  expect(fromTableQuery(toTableQuery(q))).toEqual(q);
  for(const invalid of ["page=0","page=1.5","page=1&page=2","pageSize=101","status=other","sortColumn=bad&sortDirection=ascending","sortColumn=name","sortDirection=ascending","unknown=x","search="+"a".repeat(121)])expect(parseCustomerQuery(new URLSearchParams(invalid))).toBeNull();
});
it("filtra antes de paginar, ordena con desempate estable y no muta fixtures",()=>{
  const filtered=queryCustomers(demoCustomers,{...initial,search:"alvaro lopez"});
  expect(filtered.totalItems).toBe(1);expect(filtered.rows[0].id).toBe("c006");
  const input={...initial,status:"active" as const,sort:{columnId:"creditLimit" as const,direction:"descending" as const}};
  expect(queryCustomers(demoCustomers,input).rows[0].id).toBe("c012");
  expect(queryCustomers(demoCustomers,{...input,page:2}).totalItems).toBe(8);
  expect(queryCustomers(demoCustomers,{...input,page:99}).rows).toEqual([]);
  expect(demoCustomers[0].id).toBe("c001");
});
it("GET real pagina y filtra, obtiene detalle, 404, 400 y bloquea métodos no admitidos",async()=>{
  const base=await service(),reader=createHttpCustomerReader(base),signal=new AbortController().signal;
  const first=await reader.list(initial,signal),second=await reader.list({...initial,page:2},signal);
  expect(first.totalItems).toBe(12);expect(first.rows).toHaveLength(5);
  expect(second.rows.map(row=>row.id)).not.toContain(first.rows[0].id);
  expect((await reader.get("c001",signal)).name).toBe("Ana García");
  expect((await reader.list({...initial,status:"inactive"},signal)).totalItems).toBe(4);
  expect(await reader.list({...initial,search:"imposible"},signal)).toEqual({rows:[],totalItems:0});
  await expect(reader.get("no-existe",signal)).rejects.toMatchObject({status:404});
  expect((await fetch(base+"?page=0")).status).toBe(400);
  expect((await fetch(base,{method:"PATCH"})).status).toBe(405);
  expect((await fetch(base+"/c001",{method:"DELETE"})).status).toBe(405);
  expect((await fetch(base+"/%ZZ")).status).toBe(400);
});
it("error real 500 aislado por petición, reintento y cancelación de lectura",async()=>{
  const base=await service(60),reader=createHttpCustomerReader(base);
  const controller=new AbortController();
  const pending=reader.list(initial,controller.signal);
  controller.abort();
  await expect(pending).rejects.toMatchObject({name:"AbortError"});
  await expect(createHttpCustomerReader(base,true).list(initial,new AbortController().signal)).rejects.toMatchObject({status:500});
  expect((await reader.list(initial,new AbortController().signal)).totalItems).toBe(12);
});
it("valida respuestas desconocidas y rechaza ids duplicados o páginas incoherentes",()=>{
  const row=demoCustomers[0];
  expect(decodeCustomer(row)).toEqual(row);
  for(const value of [null,{}, {...row,id:"nuevo"},{...row,creditLimit:"12"},{...row,registrationDate:"2026-02-29"}])expect(()=>decodeCustomer(value)).toThrow("invalid_response");
  expect(()=>decodePage({rows:[row,row],totalItems:2},initial)).toThrow("invalid_response");
  expect(()=>decodePage({rows:[row],totalItems:12},initial)).toThrow("invalid_response");
  expect(decodePage({rows:[],totalItems:12},{...initial,page:99})).toEqual({rows:[],totalItems:12});
});
