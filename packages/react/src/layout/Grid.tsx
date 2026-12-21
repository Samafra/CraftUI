import {createContext, useContext} from "react";
import type {CraftColumns, CraftLayoutProps, CraftResponsive, CraftSpacing, Resolved} from "./responsive.js";
import {craftBreakpoints, layoutClass, numericColumn, resolveResponsive, responsiveStyle, spaceValue} from "./responsive.js";

export interface CraftGridProps extends CraftLayoutProps {
  columns?: CraftResponsive<CraftColumns>;
  gap?: CraftResponsive<CraftSpacing>;
  rowGap?: CraftResponsive<CraftSpacing>;
  columnGap?: CraftResponsive<CraftSpacing>;
  align?: "start" | "center" | "end" | "stretch";
}
const GridColumns = createContext<Resolved<CraftColumns> | null>(null);

// Until an axis-specific breakpoint is set, follow the shared gap. Thereafter
// the last explicit override persists just like any other responsive property.
function axisGap(gap:Resolved<CraftSpacing>, override?:CraftResponsive<CraftSpacing>):Resolved<CraftSpacing> {
  if (override === undefined) return gap;
  if (typeof override === "number") return resolveResponsive(override,4);
  let current:CraftSpacing|undefined;
  return Object.fromEntries(Object.keys(craftBreakpoints).map(key=>{
    const point=key as keyof typeof craftBreakpoints;
    current=override[point] ?? current;
    return [point,current ?? gap[point]];
  })) as Resolved<CraftSpacing>;
}

/** Equal minmax(0,1fr) tracks prevent long content from growing the whole page. */
export function CraftGrid({as:Element="div",columns=1,gap=4,rowGap,columnGap,align="stretch",className,style,...rest}:CraftGridProps) {
  const resolved = resolveResponsive(columns,1);
  const sharedGap = resolveResponsive(gap,4);
  return <GridColumns.Provider value={resolved}>
    <Element {...rest} className={layoutClass("craft-grid",className)}
      style={{...style,alignItems:align,...responsiveStyle("grid-columns",resolved,value=>String(numericColumn(value))),
        ...responsiveStyle("grid-row-gap",axisGap(sharedGap,rowGap),spaceValue),
        ...responsiveStyle("grid-column-gap",axisGap(sharedGap,columnGap),spaceValue)}}/>
  </GridColumns.Provider>;
}

export interface CraftGridItemProps extends CraftLayoutProps {
  span?: CraftResponsive<CraftColumns | "full">;
  start?: CraftResponsive<CraftColumns | "auto">;
  rowSpan?: CraftResponsive<CraftColumns>;
}

/**
 * A grid item is placed on the nearest CraftGrid's tracks. Clamp start and span
 * at each breakpoint to avoid accidental implicit columns on smaller screens.
 */
export function CraftGridItem({as:Element="div",span=1,start="auto",rowSpan=1,className,style,...rest}:CraftGridItemProps) {
  const parent = useContext(GridColumns);
  const spans = resolveResponsive(span,1);
  const starts = resolveResponsive(start,"auto");
  const rows = resolveResponsive(rowSpan,1);
  const placement = Object.fromEntries(Object.keys(craftBreakpoints).map(key=>{
    const point = key as keyof typeof craftBreakpoints;
    const columns = parent ? numericColumn(parent[point]) : 12;
    const s = spans[point];
    if (s === "full") return [point,"1 / -1"];
    const first = starts[point] === "auto" ? "auto" : Math.min(columns,numericColumn(starts[point]));
    const count = Math.min(numericColumn(s),first === "auto" ? columns : columns-first+1);
    return [point,`${first} / span ${count}`];
  })) as Resolved<string>;

  return <Element {...rest} className={layoutClass("craft-grid-item",className)}
    style={{...style,...responsiveStyle("grid-placement",placement,value=>value),
      ...responsiveStyle("grid-row-span",rows,value=>`span ${numericColumn(value)}`)}}/>;
}
