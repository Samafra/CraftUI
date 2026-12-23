import {useEffect,useMemo,useState} from "react";
import {Cell,Checkbox,Column,Row,Table,TableBody,TableHeader} from "react-aria-components";
import {CraftIcon} from "@craftui/icons";
import type {ReactNode} from "react";
import {CraftPagination} from "./Pagination.js";
import {paginationState,positiveInteger} from "./paginationParts.js";
import {CraftSearchField} from "./SearchField.js";
import {CraftSelect} from "./Select.js";
import {CraftButton} from "./Button.js";
import {CraftDropdownMenu} from "./DropdownMenu.js";
import type {CraftMenuItem} from "./DropdownMenu.js";

export interface CraftColumn<T> {
  id:string;
  label:string;
  render:(row:T)=>ReactNode;
  compare?:(left:T,right:T)=>number;
  /** Explicit searchable text; JSX is never converted to text implicitly. */
  searchText?:(row:T)=>string|number|null|undefined;
}
export interface CraftTableSort {
  columnId:string;
  direction:"ascending"|"descending";
}
export interface CraftTableFilter<T> {
  id:string;
  label:string;
  options:readonly {id:string;label:string}[];
  matches:(row:T,optionId:string)=>boolean;
}
export type CraftTableFilterValues=Readonly<Record<string,string|null|undefined>>;
export interface CraftDataTableProps<T extends {id:string}> {
  label:string;
  rows:readonly T[];
  columns:readonly CraftColumn<T>[];
  pageSize?:number;
  pageSizeOptions?:readonly number[];
  onPageSizeChange?:(size:number)=>void;
  paginationVariant?:"compact"|"numbered";
  /** A.1 single-selection API remains controlled when selectionMode is omitted. */
  selectedId?:string|null;
  onSelectionChange?:(id:string|null)=>void;
  selectionMode?:"none"|"single"|"multiple";
  selectedIds?:readonly string[];
  onSelectedIdsChange?:(ids:readonly string[])=>void;
  isRowSelectable?:(row:T)=>boolean;
  rowSelectionLabel?:(row:T)=>string;
  searchable?:boolean;
  searchValue?:string;
  onSearchChange?:(value:string)=>void;
  searchLabel?:string;
  filters?:readonly CraftTableFilter<T>[];
  filterValues?:CraftTableFilterValues;
  onFilterChange?:(filterId:string,value:string|null)=>void;
  sort?:CraftTableSort|null;
  onSortChange?:(sort:CraftTableSort)=>void;
  rowActions?:(row:T)=>readonly CraftMenuItem[];
  onRowAction?:(actionId:string,row:T)=>void;
  rowActionLabel?:(row:T)=>string;
  emptyLabel?:string;
  filteredEmptyLabel?:string;
}

type InternalColumn<T>={id:string;kind:"data";column:CraftColumn<T>}|
  {id:string;kind:"selection"}|{id:string;kind:"actions"};
const emptyFilters:readonly CraftTableFilter<never>[]=[];
const defaultRowSelectionLabel=(row:{id:string})=>"Seleccionar "+row.id;
const defaultRowActionLabel=(row:{id:string})=>"Acciones de "+row.id;
function normalize(value:string){return value.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().trim();}
function uniqueColumnId(ids:Set<string>,base:string){
  let id=base;
  while(ids.has(id)) id+="_";
  ids.add(id);
  return id;
}
function SelectionCheckbox({label,disabled}:{label:string;disabled?:boolean}){
  return <Checkbox slot="selection" aria-label={label} isDisabled={disabled} className="craft-choice craft-checkbox craft-table-check">
    {({isSelected,isIndeterminate})=><span className="craft-choice-mark" aria-hidden="true">
      {isIndeterminate?<span className="craft-checkbox-dash"/>:isSelected?<CraftIcon name="check" size={16}/>:null}
    </span>}
  </Checkbox>;
}

/** Local collection: filter → sort → paginate. The consumer owns its data and business actions. */
export function CraftDataTable<T extends {id:string}>({label,rows,columns,pageSize=3,pageSizeOptions,onPageSizeChange,
  paginationVariant="compact",selectedId,onSelectionChange,selectionMode,selectedIds,onSelectedIdsChange,isRowSelectable,
  rowSelectionLabel=defaultRowSelectionLabel,searchable=false,searchValue,onSearchChange,searchLabel="Buscar registros",
  filters=emptyFilters as readonly CraftTableFilter<T>[],filterValues,onFilterChange,sort,onSortChange,
  rowActions,onRowAction,rowActionLabel=defaultRowActionLabel,emptyLabel="No hay registros.",
  filteredEmptyLabel="No hay registros que coincidan con los filtros."}:CraftDataTableProps<T>){
  const [ownQuery,setOwnQuery]=useState("");
  const [ownFilters,setOwnFilters]=useState<CraftTableFilterValues>({});
  const [ownSort,setOwnSort]=useState<CraftTableSort|null>(null);
  const [ownSingle,setOwnSingle]=useState<string|null>(null);
  const [ownMultiple,setOwnMultiple]=useState<readonly string[]>([]);
  const mode=selectionMode??(onSelectionChange?"single":"none");
  const singleControlled=selectedId!==undefined||(selectionMode===undefined&&Boolean(onSelectionChange));
  const size=positiveInteger(pageSize,3);
  const searchColumns=columns.filter(column=>column.searchText);
  const showSearch=searchable&&searchColumns.length>0;
  const query=searchValue??ownQuery;
  const normalized=showSearch?normalize(query):"";
  const values=filterValues??ownFilters;
  const activeFilters=filters.map(filter=>{
    const value=values[filter.id];
    return {filter,value:value!=null&&filter.options.some(option=>option.id===value)?value:null};
  });
  const requestedSort=sort===undefined?ownSort:sort;
  const compare=columns.find(column=>column.id===requestedSort?.columnId)?.compare;
  const activeSort=compare?requestedSort:null;
  // A changed query, filter, sort or page size immediately resets the local page,
  // even when a controlled value was modified outside the table.
  const pageKey=JSON.stringify([normalized,activeFilters.map(({filter,value})=>[filter.id,value]),activeSort?.columnId,activeSort?.direction,size]);
  const [pageState,setPageState]=useState({key:pageKey,page:1});
  const sorted=useMemo(()=>{
    const words=normalized.split(/\s+/).filter(Boolean);
    const filtered=rows.filter(row=>{
      if(!activeFilters.every(({filter,value})=>value===null||filter.matches(row,value))) return false;
      if(!words.length) return true;
      const text=normalize(searchColumns.map(column=>column.searchText?.(row)??"").join(" "));
      return words.every(word=>text.includes(word));
    });
    if(compare&&activeSort) filtered.sort((a,b)=>compare(a,b)*(activeSort.direction==="descending"?-1:1));
    return filtered;
  // Filter definitions and column callbacks are consumer inputs, not inferred from rendered cells.
  },[rows,columns,filters,values,normalized,compare,activeSort]);
  const {current:page}=paginationState(sorted.length,size,pageState.key===pageKey?pageState.page:1);
  useEffect(()=>{
    if(pageState.key!==pageKey||pageState.page!==page) setPageState({key:pageKey,page});
  },[pageKey,page,pageState]);
  const visible=sorted.slice((page-1)*size,page*size);
  const eligible=useMemo(()=>new Set(rows.filter(row=>!isRowSelectable||isRowSelectable(row)).map(row=>row.id)),[rows,isRowSelectable]);
  useEffect(()=>{
    if(ownMultiple.some(id=>!eligible.has(id))) setOwnMultiple(ids=>ids.filter(id=>eligible.has(id)));
    if(ownSingle!==null&&!eligible.has(ownSingle)) setOwnSingle(null);
  },[eligible,ownMultiple,ownSingle]);
  const multiple=[...new Set(selectedIds??ownMultiple)].filter(id=>eligible.has(id));
  const single=(singleControlled?selectedId??null:ownSingle);
  const selected=mode==="multiple"?multiple:single!==null&&eligible.has(single)?[single]:[];
  const pageIds=new Set(visible.map(row=>row.id));
  const selectablePage=visible.filter(row=>eligible.has(row.id)).map(row=>row.id);
  // RAC's collection is one page; only send visible selected keys and merge its
  // changes with off-page selections. Select-all is explicitly page-local.
  const visibleSelected=selected.filter(id=>pageIds.has(id));
  function updateMultiple(ids:readonly string[]){
    if(selectedIds===undefined) setOwnMultiple(ids);
    onSelectedIdsChange?.(ids);
  }
  const hasActions=Boolean(rowActions&&onRowAction);
  const tableColumns=useMemo<InternalColumn<T>[]>(()=>{
    const ids=new Set(columns.map(column=>column.id));
    return [
      ...(mode==="multiple"?[{id:uniqueColumnId(ids,"__craft_selection"),kind:"selection" as const}]:[]),
      ...columns.map(column=>({id:column.id,kind:"data" as const,column})),
      ...(hasActions?[{id:uniqueColumnId(ids,"__craft_actions"),kind:"actions" as const}]:[]),
    ];
  },[columns,mode,hasActions]);
  if(!columns.length) return <div className="craft-table-wrapper"><p role="status">No hay columnas configuradas.</p></div>;
  const filtering=Boolean(normalized||activeFilters.some(filter=>filter.value!==null));
  return <div className="craft-table-wrapper">
    {(showSearch||filters.length>0)&&<div className="craft-table-filters">
      {showSearch&&<CraftSearchField label={searchLabel} placeholder="Buscar…" value={query} onChange={value=>{
        if(searchValue===undefined) setOwnQuery(value);
        onSearchChange?.(value);
      }}/>}
      {activeFilters.map(({filter,value})=><CraftSelect key={filter.id} label={filter.label} options={filter.options}
        placeholder="Todos" value={value} clearable clearLabel={"Limpiar filtro: "+filter.label} onChange={next=>{
          if(filterValues===undefined) setOwnFilters(current=>({...current,[filter.id]:next}));
          onFilterChange?.(filter.id,next);
        }}/>)}
    </div>}
    {mode==="multiple"&&<div className="craft-table-selection">
      <span role="status">{multiple.length} {multiple.length===1?"seleccionado":"seleccionados"}</span>
      <CraftButton variant="tertiary" size="small" disabled={!multiple.length} onPress={()=>updateMultiple([])}>Limpiar selección de tabla</CraftButton>
    </div>}
    <div className="craft-table-scroll">
      <Table aria-label={label} className="craft-table"
        sortDescriptor={activeSort?{column:activeSort.columnId,direction:activeSort.direction}:undefined}
        onSortChange={descriptor=>{
          const next:CraftTableSort={columnId:String(descriptor.column),direction:descriptor.direction};
          if(!columns.some(column=>column.id===next.columnId&&column.compare)) return;
          if(sort===undefined) setOwnSort(next);
          onSortChange?.(next);
        }}
        selectionMode={mode} selectedKeys={mode!=="none"?visibleSelected:undefined}
        disabledKeys={visible.filter(row=>!eligible.has(row.id)).map(row=>row.id)} disabledBehavior="selection"
        onSelectionChange={mode==="none"?undefined:keys=>{
          const requested=keys==="all"?selectablePage:[...keys].map(String).filter(id=>pageIds.has(id)&&eligible.has(id));
          if(mode==="multiple") updateMultiple([...multiple.filter(id=>!pageIds.has(id)),...requested]);
          else {
            const next=requested[0]??null;
            if(!singleControlled) setOwnSingle(next);
            onSelectionChange?.(next);
          }
        }}>
        <TableHeader columns={tableColumns} dependencies={[selectablePage.length]}>
          {col=><Column id={col.id} isRowHeader={col.kind==="data"&&col.id===columns[0]?.id}
            allowsSorting={col.kind==="data"&&Boolean(col.column.compare)}
            className={"craft-column"+(col.kind!=="data"?" craft-table-utility":"")}>
            {({sortDirection})=>col.kind==="selection"
              ?<SelectionCheckbox label="Seleccionar página" disabled={!selectablePage.length}/>
              :col.kind==="actions"?"Acciones"
              :<>{col.column.label}{sortDirection&&<span aria-hidden="true"> {sortDirection==="ascending"?"↑":"↓"}</span>}</>}
          </Column>}
        </TableHeader>
        <TableBody items={visible} dependencies={[tableColumns,rowActions,onRowAction,rowActionLabel,rowSelectionLabel]} renderEmptyState={()=>filtering?filteredEmptyLabel:emptyLabel}>
          {row=><Row id={row.id} columns={tableColumns} dependencies={[rowActions,onRowAction,rowActionLabel,rowSelectionLabel]} className="craft-row">
            {col=><Cell className={"craft-cell"+(col.kind!=="data"?" craft-table-utility":"")}>
              {col.kind==="selection"?<SelectionCheckbox label={rowSelectionLabel(row)}/>
                :col.kind==="actions"?<CraftDropdownMenu label={rowActionLabel(row)} iconOnly startIcon="menu" variant="tertiary" size="small"
                  items={rowActions?.(row)??[]} onAction={id=>onRowAction?.(id,row)}/>
                :col.column.render(row)}
            </Cell>}
          </Row>}
        </TableBody>
      </Table>
    </div>
    <CraftPagination label={"Paginación de "+label} totalItems={sorted.length} page={page} pageSize={size}
      onPageChange={next=>setPageState({key:pageKey,page:next})} variant={paginationVariant}
      pageSizeOptions={pageSizeOptions} onPageSizeChange={onPageSizeChange}/>
  </div>;
}
