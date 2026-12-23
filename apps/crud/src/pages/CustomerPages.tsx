import {useState} from "react";
import {
  CraftAlert,CraftBadge,CraftContainer,CraftCurrencyField,CraftDataTable,CraftDatePicker,
  CraftGrid,CraftGridItem,CraftLink,CraftPanel,CraftSelect,CraftStack,CraftTextField,useCraftI18n
} from "@craftui/react";
import type {CraftColumn} from "@craftui/react";
import type {AppCopy} from "../app/copy";
import {paths} from "../app/routes";
import {emptyCustomer} from "../domain/customer";
import type {Customer,CustomerInput} from "../domain/customer";
import {previewCustomers} from "../domain/previewCustomers";

function Status({customer,copy}:{customer:Customer;copy:AppCopy}){
  return <CraftBadge tone={customer.status==="active"?"success":"neutral"}>
    {customer.status==="active"?copy.activeOne:copy.inactiveOne}
  </CraftBadge>;
}
export function HomePage({copy}:{copy:AppCopy}){
  const active=previewCustomers.filter(customer=>customer.status==="active").length;
  return <CraftStack gap={4}>
    <p className="crud-intro">{copy.homeIntro}</p>
    <CraftGrid columns={{base:1,sm:3}} gap={3}>
      {[{label:copy.total,value:previewCustomers.length},{label:copy.active,value:active},{label:copy.inactive,value:previewCustomers.length-active}].map(item=>
        <CraftGridItem key={item.label}>
          <CraftPanel padding={4}>
            <div className="crud-metric"><span>{item.label}</span><strong>{item.value}</strong></div>
          </CraftPanel>
        </CraftGridItem>)}
    </CraftGrid>
    <CraftPanel as="section" heading={copy.customers} description={copy.listingIntro}>
      <CraftStack direction={{base:"column",sm:"row"}} align={{base:"stretch",sm:"center"}} wrap>
        <CraftLink className="crud-primary-link" href={paths.customers} startIcon="arrow-right">{copy.view}</CraftLink>
        <CraftLink href={paths.new} startIcon="add">{copy.new}</CraftLink>
      </CraftStack>
    </CraftPanel>
    <CraftAlert title={copy.preview}>{copy.previewText}</CraftAlert>
  </CraftStack>;
}
export function CustomersPage({copy}:{copy:AppCopy}){
  const {locale}=useCraftI18n();
  const columns:CraftColumn<Customer>[]=[
    {id:"name",label:copy.name,render:row=>row.name,searchText:row=>row.name,compare:(a,b)=>a.name.localeCompare(b.name,locale)},
    {id:"email",label:copy.email,render:row=>row.email,searchText:row=>row.email},
    {id:"status",label:copy.status,render:row=><Status customer={row} copy={copy}/>}
  ];
  return <CraftStack gap={4}>
    <CraftAlert title={copy.preview}>{copy.previewText}</CraftAlert>
    <CraftPanel description={copy.listingIntro} actions={<CraftLink className="crud-primary-link" href={paths.new} startIcon="add">{copy.new}</CraftLink>}>
      <CraftDataTable label={copy.customers} rows={previewCustomers} columns={columns} searchable pageSize={2}
        paginationVariant="numbered"
        rowActions={()=>[{id:"detail",label:copy.viewDetail,icon:"info"},{id:"edit",label:copy.editAction,icon:"edit"}]}
        onRowAction={(action,row)=>{
          if(action==="detail")window.location.hash=paths.detail(row.id);
          else if(action==="edit")window.location.hash=paths.edit(row.id);
        }}/>
    </CraftPanel>
  </CraftStack>;
}
export function DetailPage({customer,copy}:{customer:Customer;copy:AppCopy}){
  const {formatDate,formatCurrency}=useCraftI18n();
  return <CraftStack gap={4}>
    <CraftPanel as="section" heading={customer.name} actions={<CraftLink className="crud-primary-link" href={paths.edit(customer.id)} startIcon="edit">{copy.editAction}</CraftLink>}>
      <dl className="crud-detail">
        <div><dt>{copy.email}</dt><dd>{customer.email}</dd></div>
        <div><dt>{copy.status}</dt><dd><Status customer={customer} copy={copy}/></dd></div>
        <div><dt>{copy.date}</dt><dd>{formatDate(customer.registrationDate,{dateStyle:"long"})}</dd></div>
        <div><dt>{copy.limit}</dt><dd>{customer.creditLimit===null?copy.notSet:formatCurrency(customer.creditLimit,"EUR")}</dd></div>
      </dl>
    </CraftPanel>
    <CraftLink href={paths.customers} startIcon="chevron-left">{copy.back}</CraftLink>
  </CraftStack>;
}
/** H.1 illustrates the future form layout only. No submit handler or save action
 * until the service and mutation flow are implemented. */
export function DraftPage({copy,customer}:{copy:AppCopy;customer?:Customer}){
  const [draft,setDraft]=useState<CustomerInput>(()=>customer?{
    name:customer.name,email:customer.email,status:customer.status,
    registrationDate:customer.registrationDate,creditLimit:customer.creditLimit
  }:{...emptyCustomer});
  function set<K extends keyof CustomerInput>(key:K,value:CustomerInput[K]){
    setDraft(current=>({...current,[key]:value}));
  }
  return <CraftStack gap={4}>
    <CraftAlert title={copy.draft}>{copy.draftText}</CraftAlert>
    <CraftPanel as={customer?"section":"div"} heading={customer?.name}>
      <CraftGrid columns={{base:1,md:2}}>
        <CraftGridItem><CraftTextField label={copy.name} value={draft.name} onChange={value=>set("name",value)}/></CraftGridItem>
        <CraftGridItem><CraftTextField label={copy.email} type="email" value={draft.email} onChange={value=>set("email",value)}/></CraftGridItem>
        <CraftGridItem><CraftSelect label={copy.status} value={draft.status}
          options={[{id:"active",label:copy.activeOne},{id:"inactive",label:copy.inactiveOne}]}
          onChange={value=>{if(value==="active"||value==="inactive")set("status",value);}}/></CraftGridItem>
        <CraftGridItem><CraftDatePicker label={copy.date} value={draft.registrationDate||null} onChange={value=>set("registrationDate",value??"")}/></CraftGridItem>
        <CraftGridItem><CraftCurrencyField label={copy.limit} value={draft.creditLimit} currency="EUR" min={0} max={1_000_000}
          onChange={value=>set("creditLimit",value)}/></CraftGridItem>
      </CraftGrid>
    </CraftPanel>
    <CraftLink href={paths.customers} startIcon="chevron-left">{copy.back}</CraftLink>
  </CraftStack>;
}
export function MissingPage({copy,customer=false}:{copy:AppCopy;customer?:boolean}){
  return <CraftContainer size="lg" padding={0}>
    <CraftPanel>
      <CraftStack gap={3}>
        <p>{customer?copy.unknownCustomer:copy.unknownRoute}</p>
        <CraftLink href={paths.customers} startIcon="chevron-left">{copy.back}</CraftLink>
      </CraftStack>
    </CraftPanel>
  </CraftContainer>;
}
