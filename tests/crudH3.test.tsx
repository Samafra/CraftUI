// @vitest-environment node
import {afterEach,expect,it,vi} from "vitest";
import {startCustomerServer} from "../apps/crud/server/http";
import {demoCustomers} from "../apps/crud/server/fixtures";
import {createHttpCustomerReader} from "../apps/crud/src/services/httpCustomerReader";
import {initialCustomerQuery} from "../apps/crud/src/services/customerService";
import type {CustomerInput} from "../apps/crud/src/domain/customer";

const closes:Array<()=>void>=[];
afterEach(()=>{while(closes.length)closes.pop()?.();vi.unstubAllGlobals();});
async function service(){
  const backend=await startCustomerServer(undefined,0);closes.push(backend.close);
  const base=backend.origin+"/api/customers";
  return {base,client:createHttpCustomerReader(base),signal:new AbortController().signal};
}
const input:CustomerInput={name:" Cliente nuevo ",email:" nuevo@example.test ",status:"active",registrationDate:"2024-02-29",creditLimit:0};
it("POST y PUT reales: normalización, id estable, lista y detalle actualizados, aislamiento de instancias",async()=>{
  const {client,signal}=await service();
  const created=await client.create(input);
  expect(created).toEqual({...input,id:"c013",name:"Cliente nuevo",email:"nuevo@example.test"});
  expect(await client.get(created.id,signal)).toEqual(created);
  expect((await client.list(initialCustomerQuery,signal)).totalItems).toBe(13);
  const changed=await client.update(created.id,{...input,name:"Modificado",status:"inactive",creditLimit:null});
  expect(changed).toMatchObject({id:created.id,name:"Modificado",status:"inactive",creditLimit:null});
  expect((await client.list({...initialCustomerQuery,search:"modificado",status:"inactive"},signal)).rows).toEqual([changed]);
  expect((await client.list(initialCustomerQuery,signal)).totalItems).toBe(13);
  const other=await service();
  expect((await other.client.list(initialCustomerQuery,other.signal)).totalItems).toBe(12);
  expect(demoCustomers).toHaveLength(12);
});
it("valida cuerpo y campos, rechaza id ajeno, duplicados concurrentes y PUT inexistente sin mutar",async()=>{
  const {base,client,signal}=await service();
  const post=(body:string,contentType="application/json")=>fetch(base,{method:"POST",headers:{"Content-Type":contentType},body});
  for(const body of ["{",JSON.stringify({...input,id:"c001"}),JSON.stringify({...input,creditLimit:"12"}),JSON.stringify({...input,name:"x".repeat(17_000)})])
    expect((await post(body)).status).toBe(400);
  expect((await post(JSON.stringify(input),"text/plain")).status).toBe(400);
  await expect(client.create({...input,name:" ",email:"bad",registrationDate:"2025-02-29",creditLimit:-1})).rejects.toMatchObject({
    status:400,fieldErrors:{name:"invalid_name",email:"invalid_email",registrationDate:"invalid_date",creditLimit:"invalid_credit_limit"}});
  await expect(client.update("missing",input)).rejects.toMatchObject({status:404});
  await expect(client.update("c001",{...input,email:"BRUNO@example.test"})).rejects.toMatchObject({status:409,fieldErrors:{email:"email_conflict"}});
  const concurrent=await Promise.allSettled([client.create(input),client.create({...input,email:"NUEVO@example.test"})]);
  expect(concurrent.filter(r=>r.status==="fulfilled")).toHaveLength(1);
  expect(concurrent.find(r=>r.status==="rejected")).toMatchObject({reason:{status:409}});
  expect(await client.get("c001",signal)).toEqual(demoCustomers[0]);
  expect((await client.list(initialCustomerQuery,signal)).totalItems).toBe(13);
});
it("fallo HTTP de escritura no muta; el adaptador ignora errores arbitrarios y rechaza éxito inválido",async()=>{
  const {base,client,signal}=await service();
  const failing=createHttpCustomerReader(base,true);
  await expect(failing.create(input)).rejects.toMatchObject({status:500});
  await expect(failing.update("c001",input)).rejects.toMatchObject({status:500});
  expect((await client.list(initialCustomerQuery,signal)).totalItems).toBe(12);
  expect(await client.get("c001",signal)).toEqual(demoCustomers[0]);
  const mock=vi.fn().mockResolvedValueOnce(Response.json({message:"unsafe",fieldErrors:{name:"unsafe",email:"email_conflict",unknown:"x"}},{status:409}))
    .mockResolvedValueOnce(Response.json({...input,id:"c002"},{status:200}))
    .mockResolvedValueOnce(Response.json({...input,id:"c013"},{status:200}));
  vi.stubGlobal("fetch",mock);
  await expect(client.create(input)).rejects.toMatchObject({status:409,fieldErrors:{email:"email_conflict"}});
  await expect(client.update("c001",input)).rejects.toMatchObject({code:"invalid_response"});
  await expect(client.create(input)).rejects.toMatchObject({code:"invalid_response"});
});
