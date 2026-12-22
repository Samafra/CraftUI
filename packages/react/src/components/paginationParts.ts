// Normalize API input before deriving ranges; never render an unbounded page collection.
export function positiveInteger(value:number,fallback=1) {
  return Number.isFinite(value)?Math.min(Number.MAX_SAFE_INTEGER,Math.max(1,Math.floor(value))):fallback;
}
export function paginationState(totalItems:number,pageSize:number,page:number) {
  const total=Number.isFinite(totalItems)?Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(totalItems))):0;
  const size=positiveInteger(pageSize);
  const count=Math.max(1,Math.ceil(total/size));
  const current=Math.min(positiveInteger(page),count);
  return {total,size,count,current,first:total?(current-1)*size+1:0,last:Math.min(current*size,total)};
}

/** Always show boundaries and up to two neighbors on either side of the current page.
 * Expand a single missing page instead of showing an ellipsis for it. */
export function pageWindow(current:number,count:number):(number|string)[] {
  const pages=[...new Set([1,count,...[-2,-1,0,1,2].map(offset=>current+offset).filter(page=>page>=1&&page<=count)])].sort((a,b)=>a-b);
  const result:(number|string)[]=[];
  for(const page of pages) {
    const previous=result.at(-1);
    if(typeof previous==="number"&&page-previous===2) result.push(previous+1);
    else if(typeof previous==="number"&&page-previous>2) result.push("gap-"+previous);
    result.push(page);
  }
  return result;
}
