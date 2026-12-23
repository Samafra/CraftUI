// Domain data is JSON, independent of React, display language and routing.
export type CustomerStatus="active"|"inactive";
export interface CustomerInput {
  name:string;
  email:string;
  status:CustomerStatus;
  registrationDate:string;
  creditLimit:number|null;
}
export interface Customer extends CustomerInput {id:string}
export type CustomerFieldErrors=Partial<Record<keyof CustomerInput,string>>;
export const emptyCustomer:Readonly<CustomerInput>={name:"",email:"",status:"active",registrationDate:"",creditLimit:null};

/** Safe, URL-compatible ids; "nuevo" is reserved for the creation route. */
export function isCustomerId(value:unknown):value is string {
  return typeof value==="string"&&/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(value)&&value!=="nuevo";
}
// An ISO date is not a UTC instant. Validate individual Gregorian components,
// including leap years, rather than silently normalizing out-of-range days.
export function isRegistrationDate(value:unknown):value is string {
  if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const [year,month,day]=value.split("-").map(Number);
  const leap=year%4===0&&(year%100!==0||year%400===0);
  const days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
  return year>=1&&month>=1&&month<=12&&day>=1&&day<=days[month-1];
}
export function normalizeCustomer(input:CustomerInput):CustomerInput {
  return {...input,name:input.name.trim(),email:input.email.trim()};
}
/** Stable error codes: application or server translates them for display. */
export function validateCustomer(input:CustomerInput):CustomerFieldErrors {
  const clean=normalizeCustomer(input),errors:CustomerFieldErrors={};
  if(!clean.name||clean.name.length>120)errors.name="invalid_name";
  if(clean.email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))errors.email="invalid_email";
  if(clean.status!=="active"&&clean.status!=="inactive")errors.status="invalid_status";
  if(!isRegistrationDate(clean.registrationDate))errors.registrationDate="invalid_date";
  if(clean.creditLimit!==null&&(!Number.isFinite(clean.creditLimit)||clean.creditLimit<0||clean.creditLimit>1_000_000))
    errors.creditLimit="invalid_credit_limit";
  return errors;
}
