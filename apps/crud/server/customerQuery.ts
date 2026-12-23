import type {Customer} from "../src/domain/customer";
import type {CustomerPage,CustomerQuery} from "../src/services/customerService";
import {isSortColumn,initialCustomerQuery} from "../src/services/customerService";

const allowed=new Set(["page","pageSize","search","status","sortColumn","sortDirection"]);
// Treat every external query as untrusted: reject duplicates and ambiguous defaults.
export function parseCustomerQuery(params:URLSearchParams):CustomerQuery|null{
  const seen=new Set<string>();
  for(const key of params.keys()){
    if(!allowed.has(key)||seen.has(key))return null;
    seen.add(key);
  }
  function integer(key:string,fallback:number,max:number):number|null{
    const value=params.get(key);
    if(value===null)return fallback;
    if(!/^[1-9]\d*$/.test(value))return null;
    const number=Number(value);
    return Number.isSafeInteger(number)&&number<=max?number:null;
  }
  const page=integer("page",initialCustomerQuery.page,1_000_000);
  const pageSize=integer("pageSize",initialCustomerQuery.pageSize,100);
  const search=params.get("search")??"";
  const status=params.get("status");
  const column=params.get("sortColumn"),direction=params.get("sortDirection");
  if(page===null||pageSize===null||search.length>120||
      (status!==null&&status!=="active"&&status!=="inactive"))return null;
  if((column!==null||direction!==null)&&
      (!isSortColumn(column)||(direction!=="ascending"&&direction!=="descending")))return null;
  return {page,pageSize,search,status,sort:isSortColumn(column)&&
    (direction==="ascending"||direction==="descending")?{columnId:column,direction}:null};
}
const normalize=(text:string)=>text.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim();
const compareText=new Intl.Collator("es",{sensitivity:"base"}).compare;
export function queryCustomers(records:readonly Customer[],query:CustomerQuery):CustomerPage{
  const words=normalize(query.search).split(/\s+/).filter(Boolean);
  const rows=records.filter(row=>(!query.status||row.status===query.status)&&
    words.every(word=>normalize(row.name+" "+row.email).includes(word)));
  // Always tie-break by id; null credit limits sort last in both directions.
  rows.sort((a,b)=>{
    const sort=query.sort;
    if(sort){
      const x=a[sort.columnId],y=b[sort.columnId];
      if(x===null&&y!==null)return 1;
      if(y===null&&x!==null)return -1;
      const result=typeof x==="number"&&typeof y==="number"?x-y:compareText(String(x),String(y));
      if(result)return result*(sort.direction==="ascending"?1:-1);
    }
    return a.id<b.id?-1:a.id>b.id?1:0;
  });
  const start=(query.page-1)*query.pageSize;
  return {rows:rows.slice(start,start+query.pageSize),totalItems:rows.length};
}
