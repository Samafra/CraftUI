import {useCraftI18n} from "../i18n.js";
import {Button} from "react-aria-components";
import {CraftButton} from "./Button.js";
import {paginationState,pageWindow} from "./paginationParts.js";

export interface CraftPaginationProps {
  label?:string;
  /** Number of records, not just the loaded page. */
  totalItems:number;
  /** Pages are one-based; the application owns the current page and records. */
  page:number;
  pageSize:number;
  onPageChange:(page:number)=>void;
  /** Optional size selection; consumer owns its page-size and page-reset policy. */
  pageSizeOptions?:readonly number[];
  onPageSizeChange?:(size:number)=>void;
  variant?:"numbered"|"compact";
  disabled?:boolean;
  previousLabel?:string;
  nextLabel?:string;
  pageSizeLabel?:string;
  /** Optional range replacement, e.g. while a remote total is pending. */
  rangeLabel?:string;
  id?:string;
  className?:string;
}

export function CraftPagination({label:customLabel,totalItems,page,pageSize,onPageChange,pageSizeOptions,
  onPageSizeChange,variant="numbered",disabled=false,previousLabel:customPreviousLabel,nextLabel:customNextLabel,
  pageSizeLabel:customPageSizeLabel,rangeLabel,id,className}:CraftPaginationProps) {
  const {t,formatNumber:n}=useCraftI18n();
  const label=customLabel??t("pagination");
  const previousLabel=customPreviousLabel??t("previous");
  const nextLabel=customNextLabel??t("next");
  const pageSizeLabel=customPageSizeLabel??t("pageSize");
  const {total,size,count,current,first,last}=paginationState(totalItems,pageSize,page);
  const options=[...new Set([size,...(pageSizeOptions??[]).filter(n=>Number.isSafeInteger(n)&&n>0)])].sort((a,b)=>a-b);
  // Controlled: clamping is a presentation safeguard, not an unsolicited callback.
  const request=(next:number)=>{if(!disabled&&total>0&&next>=1&&next<=count&&next!==current) onPageChange(next);};
  return <nav id={id} aria-label={label} className={"craft-pagination"+(className?" "+className:"")}>
    <span aria-live="polite" aria-atomic="true">{rangeLabel??t("recordRange",{first:n(first),last:n(last),total:n(total)})}</span>
    {onPageSizeChange&&pageSizeOptions&&options.length>1&&<label className="craft-page-size">
      <span>{pageSizeLabel}</span>
      <select className="craft-page-size-select" value={size} disabled={disabled}
        onChange={event=>{const next=Number(event.target.value);if(!disabled&&next!==size&&options.includes(next)) onPageSizeChange(next);}}>
        {options.map(option=><option key={option} value={option}>{n(option)}</option>)}
      </select>
    </label>}
    <div className="craft-pagination-actions">
      <CraftButton variant="secondary" size="small" disabled={disabled||current<=1} onPress={()=>request(current-1)}>{previousLabel}</CraftButton>
      {variant==="compact"
        ?<span aria-live="polite" aria-atomic="true">{t("pageOf",{page:n(current),count:n(count)})}</span>
        :<div className="craft-page-numbers">
          {pageWindow(current,count).map(entry=>typeof entry==="number"
            ?<Button key={entry} className="craft-page-number" aria-label={t("page",{page:n(entry)})}
                aria-current={entry===current?"page":undefined} isDisabled={disabled||total===0}
                onPress={()=>request(entry)}>{n(entry)}</Button>
            :<span key={entry} className="craft-page-gap" aria-hidden="true">…</span>)}
        </div>}
      <CraftButton variant="secondary" size="small" disabled={disabled||current>=count} onPress={()=>request(current+1)}>{nextLabel}</CraftButton>
    </div>
  </nav>;
}
