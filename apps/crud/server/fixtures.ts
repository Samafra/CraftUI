import type {Customer} from "../src/domain/customer";
// Fictional records owned by the demo HTTP service.
export const demoCustomers:readonly Customer[]=[
  {id:"c001",name:"Ana García",email:"ana@example.test",status:"active",registrationDate:"2026-01-15",creditLimit:1200},
  {id:"c002",name:"Bruno Costa",email:"bruno@example.test",status:"inactive",registrationDate:"2026-03-08",creditLimit:null},
  {id:"c003",name:"Laura Martín",email:"laura@example.test",status:"active",registrationDate:"2026-06-21",creditLimit:750.5},
  {id:"c004",name:"David Ruiz",email:"david@example.test",status:"active",registrationDate:"2026-02-11",creditLimit:500},
  {id:"c005",name:"Marta Vidal",email:"marta@example.test",status:"inactive",registrationDate:"2026-04-15",creditLimit:0},
  {id:"c006",name:"Álvaro López",email:"alvaro@example.test",status:"active",registrationDate:"2026-07-04",creditLimit:1500},
  {id:"c007",name:"Núria Serra",email:"nuria@example.test",status:"active",registrationDate:"2026-05-12",creditLimit:890},
  {id:"c008",name:"Hugo Pérez",email:"hugo@example.test",status:"inactive",registrationDate:"2026-08-03",creditLimit:null},
  {id:"c009",name:"Elena Torres",email:"elena@example.test",status:"active",registrationDate:"2026-09-10",creditLimit:100},
  {id:"c010",name:"Pau Ferrer",email:"pau@example.test",status:"active",registrationDate:"2026-10-01",creditLimit:250},
  {id:"c011",name:"Clara Soler",email:"clara@example.test",status:"inactive",registrationDate:"2026-11-15",creditLimit:30},
  {id:"c012",name:"Jordi Roca",email:"jordi@example.test",status:"active",registrationDate:"2026-12-01",creditLimit:2000}
];
