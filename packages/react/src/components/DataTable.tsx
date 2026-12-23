import {useCraftI18n} from "../i18n.js";
import {useCallback,useEffect,useMemo,useState} from "react";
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
  /** Remote sorting capability, independent of any local comparator. */
  sortable?:boolean;
  /** Explicit searchable text; JSX is never converted to text implicitly. */
  searchText?:(row:T)=>string|number|null|undefined;
}
export interface CraftTableSort {
  columnId:string;
  direction:"ascending"|"descending";
}
export interface CraftTableFilterDefinition {
  id:string;
  label:string;
  options:readonly {id:string;label:string}[];
}
export interface CraftTableFilter<T> extends CraftTableFilterDefinition {
  matches:(row:T,optionId:string)=>boolean;
}
export type CraftTableFilterValues=Readonly<Record<string,string|null|undefined>>;
/** A single controlled query prevents separate page/filter events from racing. */
export interface CraftRemoteTableQuery {
  page:number;
  pageSize:number;
  search:string;
  filters:CraftTableFilterValues;
  sort:CraftTableSort|null;
}
export type CraftRemoteTableState=
  {status:"ready"|"loading"}|
  {status:"error";message?:string;onRetry?:()=>void};
export interface CraftRemoteTableOptions {
  query:CraftRemoteTableQuery;
  onQueryChange:(query:CraftRemoteTableQuery)=>void;
  /** Total matching records across all pages, not rows.length. */
  totalItems:number;
  state:CraftRemoteTableState;
  filters?:readonly CraftTableFilterDefinition[];
  loadingLabel?:string;
  retryLabel?:string;
}
export interface CraftDataTableProps<T extends {id:string}> {
  label:string;
  rows:readonly T[];
  columns:readonly CraftColumn<T>[];
  /** When set, rows are the already processed page and all query changes are controlled. */
  remote?:CraftRemoteTableOptions;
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

/** Local collection or controlled remote page; the consumer owns network and business actions. */
export function CraftDataTable<T extends {id:string}>({label,rows,columns,remote,pageSize=3,pageSizeOptions,onPageSizeChange,
  paginationVariant="compact",selectedId,onSelectionChange,selectionMode,selectedIds,onSelectedIdsChange,isRowSelectable,
  rowSelectionLabel:customSelectionLabel,searchable=false,searchValue,onSearchChange,searchLabel:customSearchLabel,
  filters=emptyFilters as readonly CraftTableFilter<T>[],filterValues,onFilterChange,sort,onSortChange,
  rowActions,onRowAction,rowActionLabel:customActionLabel,emptyLabel:customEmptyLabel,
  filteredEmptyLabel:customFilteredEmptyLabel}:CraftDataTableProps<T>){
  const {t,formatNumber:n}=useCraftI18n();
  const searchLabel=customSearchLabel??t("searchRecords");
  const emptyLabel=customEmptyLabel??t("noRecords");
  const filteredEmptyLabel=customFilteredEmptyLabel??t("filteredEmpty");
  const defaultSelection=useCallback((row:T)=>t("selectItem",{label:row.id}),[t]);
  const defaultAction=useCallback((row:T)=>t("itemActions",{label:row.id}),[t]);
  const rowSelectionLabel=customSelectionLabel??defaultSelection,rowActionLabel=customActionLabel??defaultAction;
  const [ownQuery,setOwnQuery]=useState("");
  const [ownFilters,setOwnFilters]=useState<CraftTableFilterValues>({});
  const [ownSort,setOwnSort]=useState<CraftTableSort|null>(null);
  const [ownSingle,setOwnSingle]=useState<string|null>(null);
  const [ownMultiple,setOwnMultiple]=useState<readonly string[]>([]);
  const mode=selectionMode??(onSelectionChange?"single":"none");
  const singleControlled=selectedId!==undefined||(selectionMode===undefined&&Boolean(onSelectionChange));
  const size=positiveInteger(remote?.query.pageSize??pageSize,3);
  const ready=!remote||remote.state.status==="ready";
  const loading=remote?.state.status==="loading";
  const failure=remote?.state.status==="error"?remote.state:undefined;
  const remoteMode=Boolean(remote);
  const searchColumns=columns.filter(column=>column.searchText);
  const showSearch=searchable&&(remoteMode||searchColumns.length>0);
  const query=remote?.query.search??searchValue??ownQuery;
  const normalized=showSearch?normalize(query):"";
  const values=remote?.query.filters??filterValues??ownFilters;
  const filterDefinitions=remote?remote.filters??[]:filters;
  const activeFilters=filterDefinitions.map(filter=>{
    const value=values[filter.id];
    return {filter,value:value!=null&&filter.options.some(option=>option.id===value)?value:null};
  });
  const requestedSort=remote?remote.query.sort:sort===undefined?ownSort:sort;
  const sortColumn=columns.find(column=>column.id===requestedSort?.columnId);
  const canSort=(column:CraftColumn<T>)=>remoteMode?(column.sortable??Boolean(column.compare)):Boolean(column.compare);
  const compare=sortColumn?.compare;
  const activeSort=sortColumn&&canSort(sortColumn)?requestedSort:null;
  function requestQuery(change:Partial<CraftRemoteTableQuery>){
    if(remote) remote.onQueryChange({...remote.query,...change});
  }
  // A changed query, filter, sort or page size immediately resets the local page,
  // even when a controlled value was modified outside the table.
  const pageKey=JSON.stringify([normalized,activeFilters.map(({filter,value})=>[filter.id,value]),activeSort?.columnId,activeSort?.direction,size]);
  const [pageState,setPageState]=useState({key:pageKey,page:1});
  const sorted=useMemo(()=>{
    if(remoteMode) return rows; // Never run local predicates or comparators on a remote page.
    const words=normalized.split(/\s+/).filter(Boolean);
    const filtered=rows.filter(row=>{
      if(!filters.every(filter=>{
        const value=values[filter.id];
        return value==null||!filter.options.some(option=>option.id===value)||filter.matches(row,value);
      })) return false;
      if(!words.length) return true;
      const text=normalize(searchColumns.map(column=>column.searchText?.(row)??"").join(" "));
      return words.every(word=>text.includes(word));
    });
    if(compare&&activeSort) filtered.sort((a,b)=>compare(a,b)*(activeSort.direction==="descending"?-1:1));
    return filtered;
  // Filter definitions and column callbacks are consumer inputs, not inferred from rendered cells.
  },[remoteMode,rows,columns,filters,values,normalized,compare,activeSort]);
  const total=remote?remote.totalItems:sorted.length;
  const {current:page}=paginationState(total,size,remote?.query.page??(pageState.key===pageKey?pageState.page:1));
  useEffect(()=>{
    if(!remoteMode&&(pageState.key!==pageKey||pageState.page!==page)) setPageState({key:pageKey,page});
  },[remoteMode,pageKey,page,pageState]);
  const visible=remoteMode?(ready?rows:[]):sorted.slice((page-1)*size,page*size);
  const eligible=useMemo(()=>new Set(rows.filter(row=>!isRowSelectable||isRowSelectable(row)).map(row=>row.id)),[rows,isRowSelectable]);
  const knownIds=useMemo(()=>new Set(rows.map(row=>row.id)),[rows]);
  // Only the application knows whether off-page ids still exist on the server.
  const retain=(id:string)=>remoteMode?(!ready||!knownIds.has(id)||eligible.has(id)):eligible.has(id);
  useEffect(()=>{
    if(ownMultiple.some(id=>!retain(id))) setOwnMultiple(ids=>ids.filter(retain));
    if(ownSingle!==null&&!retain(ownSingle)) setOwnSingle(null);
  },[remoteMode,ready,knownIds,eligible,ownMultiple,ownSingle]);
  const multiple=[...new Set(selectedIds??ownMultiple)].filter(retain);
  const single=(singleControlled?selectedId??null:ownSingle);
  const selected=mode==="multiple"?multiple:single!==null&&retain(single)?[single]:[];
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
  if(!columns.length) return <div className="craft-table-wrapper"><p role="status">{t("noColumns")}</p></div>;
  const filtering=Boolean(normalized||activeFilters.some(filter=>filter.value!==null));
  return <div className="craft-table-wrapper">
    {(showSearch||filterDefinitions.length>0)&&<div className="craft-table-filters">
      {showSearch&&<CraftSearchField label={searchLabel} placeholder={t("searchPlaceholder")} value={query} onChange={value=>{
        if(remote) requestQuery({search:value,page:1});
        else {if(searchValue===undefined) setOwnQuery(value);onSearchChange?.(value);}
      }}/>}
      {activeFilters.map(({filter,value})=><CraftSelect key={filter.id} label={filter.label} options={filter.options}
        placeholder={t("all")} value={value} clearable clearLabel={t("clearFilter",{label:filter.label})} onChange={next=>{
          if(remote) requestQuery({filters:{...values,[filter.id]:next},page:1});
          else {if(filterValues===undefined) setOwnFilters(current=>({...current,[filter.id]:next}));onFilterChange?.(filter.id,next);}
        }}/>)}
    </div>}
    {mode==="multiple"&&<div className="craft-table-selection">
      <span role="status">{t(multiple.length===1?"selectedOne":"selectedMany",{count:n(multiple.length)})}</span>
      <CraftButton variant="tertiary" size="small" disabled={!multiple.length} onPress={()=>updateMultiple([])}>{t("clearTableSelection")}</CraftButton>
    </div>}
    {loading&&<div className="craft-table-status" role="status">{remote?.loadingLabel??t("loadingRecords")}</div>}
    {failure&&<div className="craft-table-status">
      <span role="alert">{failure.message??t("loadError")}</span>
      {failure.onRetry&&<CraftButton variant="secondary" size="small" onPress={failure.onRetry}>{remote?.retryLabel??t("retry")}</CraftButton>}
    </div>}
    <div className="craft-table-scroll" aria-busy={loading||undefined}>
      <Table aria-label={label} className="craft-table"
        sortDescriptor={activeSort?{column:activeSort.columnId,direction:activeSort.direction}:undefined}
        onSortChange={descriptor=>{
          const next:CraftTableSort={columnId:String(descriptor.column),direction:descriptor.direction};
          if(!columns.some(column=>column.id===next.columnId&&canSort(column))) return;
          if(remote) requestQuery({sort:next,page:1});
          else {if(sort===undefined) setOwnSort(next);onSortChange?.(next);}
        }}
        selectionMode={mode} selectedKeys={mode!=="none"?visibleSelected:undefined}
        disabledKeys={visible.filter(row=>!eligible.has(row.id)).map(row=>row.id)} disabledBehavior="selection"
        onSelectionChange={mode==="none"||!ready?undefined:keys=>{
          const requested=keys==="all"?selectablePage:[...keys].map(String).filter(id=>pageIds.has(id)&&eligible.has(id));
          if(mode==="multiple") updateMultiple([...multiple.filter(id=>!pageIds.has(id)),...requested]);
          else {
            const next=requested[0]??null;
            if(!singleControlled) setOwnSingle(next);
            onSelectionChange?.(next);
          }
        }}>
        <TableHeader columns={tableColumns} dependencies={[selectablePage.length,remoteMode,t]}>
          {col=><Column id={col.id} isRowHeader={col.kind==="data"&&col.id===columns[0]?.id}
            allowsSorting={col.kind==="data"&&canSort(col.column)}
            className={"craft-column"+(col.kind!=="data"?" craft-table-utility":"")}>
            {({sortDirection})=>col.kind==="selection"
              ?<SelectionCheckbox label={t("selectPage")} disabled={!selectablePage.length}/>
              :col.kind==="actions"?t("actions")
              :<>{col.column.label}{sortDirection&&<span aria-hidden="true"> {sortDirection==="ascending"?"↑":"↓"}</span>}</>}
          </Column>}
        </TableHeader>
        <TableBody items={visible} dependencies={[tableColumns,rowActions,onRowAction,rowActionLabel,rowSelectionLabel]} renderEmptyState={()=>!ready?<span aria-hidden="true">—</span>:remoteMode?<span role="status">{filtering?filteredEmptyLabel:emptyLabel}</span>:filtering?filteredEmptyLabel:emptyLabel}>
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
    <CraftPagination label={t("tablePagination",{label})} totalItems={total} page={page} pageSize={size}
      onPageChange={next=>remote?requestQuery({page:next}):setPageState({key:pageKey,page:next})} variant={paginationVariant}
      disabled={!ready} rangeLabel={!ready?t("pendingTotal"):undefined}
      pageSizeOptions={pageSizeOptions} onPageSizeChange={remote?next=>requestQuery({pageSize:next,page:1}):onPageSizeChange}/>
  </div>;
}
