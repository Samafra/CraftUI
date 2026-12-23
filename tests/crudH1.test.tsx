import {expect,it} from "vitest";
import {parseRoute,paths} from "../apps/crud/src/app/routes";
import {isCustomerId,isRegistrationDate,normalizeCustomer,validateCustomer} from "../apps/crud/src/domain/customer";
import type {CustomerInput} from "../apps/crud/src/domain/customer";
import {initialCustomerQuery} from "../apps/crud/src/services/customerService";

it("reconoce rutas nativas, enlaces directos y sus identificadores sin ambigüedad",()=>{
  for(const hash of ["","#","#/"])expect(parseRoute(hash)).toEqual({kind:"home"});
  expect(parseRoute(paths.customers)).toEqual({kind:"customers"});
  expect(parseRoute(paths.new)).toEqual({kind:"new"});
  expect(parseRoute(paths.detail("c001"))).toEqual({kind:"detail",id:"c001"});
  expect(parseRoute(paths.edit("A-1_2"))).toEqual({kind:"edit",id:"A-1_2"});
  expect(parseRoute("#/clientes/%63%30%30%31")).toEqual({kind:"detail",id:"c001"});
});
it("rechaza fragmentos inválidos y no construye rutas con ids reservados o inseguros",()=>{
  for(const hash of ["#desconocido","#/clientes/","#/clientes/%ZZ","#/clientes/%2F","#/clientes/nuevo/editar","#/clientes/%6Euevo","#/clientes/a/editar/extra","#/clientes/a?x=1"])
    expect(parseRoute(hash)).toEqual({kind:"notFound"});
  for(const id of ["","nuevo","a/b","a?x","../a","x".repeat(65)]){
    expect(isCustomerId(id)).toBe(false);
    expect(()=>paths.detail(id)).toThrow(TypeError);
  }
});
it("valida fechas gregorianas sin corrección automática ni zonas horarias",()=>{
  for(const date of ["2024-02-29","2000-02-29","0001-01-01","2026-12-31"])expect(isRegistrationDate(date)).toBe(true);
  for(const date of ["2025-02-29","1900-02-29","2026-04-31","2026-00-01","2026-13-01","2026-01-00","0000-01-01","2026-1-01","2026-01-01T00:00:00Z"])
    expect(isRegistrationDate(date)).toBe(false);
});
it("normaliza sin mutar y comprueba reglas de negocio tipadas",()=>{
  const customer:CustomerInput={name:" Ana ",email:" ana@example.test ",status:"active",registrationDate:"2024-02-29",creditLimit:0};
  expect(normalizeCustomer(customer)).toEqual({...customer,name:"Ana",email:"ana@example.test"});
  expect(customer.name).toBe(" Ana ");
  expect(validateCustomer(customer)).toEqual({});
  expect(validateCustomer({...customer,creditLimit:null})).toEqual({});
  expect(validateCustomer({...customer,name:"",email:"bad",registrationDate:"2023-02-29",creditLimit:Infinity})).toEqual({
    name:"invalid_name",email:"invalid_email",registrationDate:"invalid_date",creditLimit:"invalid_credit_limit"});
  expect(validateCustomer({...customer,creditLimit:-1})).toHaveProperty("creditLimit");
  expect(validateCustomer({...customer,creditLimit:1_000_001})).toHaveProperty("creditLimit");
  expect(initialCustomerQuery).toEqual({page:1,pageSize:10,search:"",status:null,sort:null});
});
