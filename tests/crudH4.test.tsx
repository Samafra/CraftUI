// @vitest-environment node
import {afterEach,expect,it,vi} from "vitest";
import {startCustomerServer} from "../apps/crud/server/http";
import {demoCustomers} from "../apps/crud/server/fixtures";
import {createHttpCustomerReader} from "../apps/crud/src/services/httpCustomerReader";
import {initialCustomerQuery} from "../apps/crud/src/services/customerService";
import type {CustomerService} from "../apps/crud/src/services/customerService";

const closes:Array<()=>void>=[];
afterEach(()=>{while(closes.length)closes.pop()?.();vi.unstubAllGlobals();});
async function service(){
  const backend=await startCustomerServer(undefined,0);closes.push(backend.close);
  const base=backend.origin+"/api/customers";
  const client:CustomerService=createHttpCustomerReader(base);
  return {base,client,signal:new AbortController().signal};
}
it("DELETE 204 sin cuerpo, GET/PUT 404, consulta y paginación actualizadas, no reutiliza ids",async()=>{
  const {base,client,signal}=await service();
  const response=await fetch(base+"/c001",{method:"DELETE"});
  expect(response.status).toBe(204);expect(await response.text()).toBe("");
  await expect(client.get("c001",signal)).rejects.toMatchObject({status:404});
  const {id,...input}=demoCustomers[0];
  await expect(client.update(id,input)).rejects.toMatchObject({status:404});
  await expect(client.remove(id)).rejects.toMatchObject({status:404});
  await client.remove("c012");
  const page=await client.list({...initialCustomerQuery,page:3,pageSize:5},signal);
  expect(page).toEqual({rows:[],totalItems:10});
  const created=await client.create(input);
  expect(created.id).toBe("c013");expect(created.email).toBe(input.email);
  await client.remove(created.id);
  expect((await client.create(input)).id).toBe("c014");
  expect(demoCustomers).toHaveLength(12);
});
it("DELETE rechaza id, parámetros o cuerpo inválidos y fallo simulado; operaciones concurrentes no borran otro registro",async()=>{
  const {base,client,signal}=await service();
  for(const path of ["/%ZZ","/nuevo","/c001?x=1"])
    expect((await fetch(base+path,{method:"DELETE"})).status).toBe(400);
  const collection=await fetch(base,{method:"DELETE"});
  expect(collection.status).toBe(405);expect(collection.headers.get("allow")).toBe("GET, POST");
  expect((await fetch(base+"/c001",{method:"DELETE",body:"x"})).status).toBe(400);
  await expect(createHttpCustomerReader(base,true).remove("c001")).rejects.toMatchObject({status:500});
  expect(await client.get("c001",signal)).toEqual(demoCustomers[0]);
  const concurrent=await Promise.allSettled([client.remove("c001"),client.remove("c001")]);
  expect(concurrent.filter(r=>r.status==="fulfilled")).toHaveLength(1);
  expect(concurrent.find(r=>r.status==="rejected")).toMatchObject({reason:{status:404}});
  expect(await client.get("c002",signal)).toEqual(demoCustomers[1]);
  expect((await client.list(initialCustomerQuery,signal)).totalItems).toBe(11);
});
it("el adaptador exige 204, no decodifica JSON ni reintenta automáticamente",async()=>{
  const {client}=await service();
  const mock=vi.fn().mockResolvedValueOnce(new Response(null,{status:204}))
    .mockResolvedValueOnce(Response.json({ok:true},{status:200}))
    .mockRejectedValueOnce(new TypeError("network"));
  vi.stubGlobal("fetch",mock);
  await expect(client.remove("nuevo")).rejects.toMatchObject({status:400});expect(mock).not.toHaveBeenCalled();
  await expect(client.remove("c001")).resolves.toBeUndefined();
  await expect(client.remove("c001")).rejects.toMatchObject({code:"invalid_response"});
  await expect(client.remove("c001")).rejects.toThrow("network");
  expect(mock).toHaveBeenCalledTimes(3);
  expect(mock.mock.calls[0][1]).toMatchObject({method:"DELETE"});
});
