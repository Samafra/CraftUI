import type {Customer} from "./customer";
// H.1 navigation fixtures only. No persistence or service is implied.
export const previewCustomers:readonly Customer[]=[
  {id:"c001",name:"Ana García",email:"ana@example.test",status:"active",registrationDate:"2026-01-15",creditLimit:1200},
  {id:"c002",name:"Bruno Costa",email:"bruno@example.test",status:"inactive",registrationDate:"2026-03-08",creditLimit:null},
  {id:"c003",name:"Laura Martín",email:"laura@example.test",status:"active",registrationDate:"2026-06-21",creditLimit:750.5}
];
