import type {CSSProperties, HTMLAttributes} from "react";

/** Viewport breakpoints, mobile first. Missing values inherit the previous breakpoint. */
export const craftBreakpoints = {base:0, sm:640, md:768, lg:1024, xl:1280} as const;
export type CraftBreakpoint = keyof typeof craftBreakpoints;
export type CraftResponsive<T> = T | Readonly<Partial<Record<CraftBreakpoint,T>>>;
export type CraftSpacing = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12;
export type CraftColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type CraftLayoutElement = "div" | "section" | "article" | "aside" | "header" | "footer" | "main" | "nav";
export interface CraftLayoutProps extends HTMLAttributes<HTMLElement> {
  as?: CraftLayoutElement;
}

const points = Object.keys(craftBreakpoints) as CraftBreakpoint[];
export type Resolved<T> = Record<CraftBreakpoint,T>;

/** Resolve once during render, not from window dimensions; SSR and hydration stay deterministic. */
export function resolveResponsive<T extends string | number | boolean>(value: CraftResponsive<T> | undefined, fallback:T): Resolved<T> {
  if (typeof value !== "object" || value === null) {
    return Object.fromEntries(points.map(point=>[point,value ?? fallback])) as Resolved<T>;
  }
  let current = fallback;
  return Object.fromEntries(points.map(point=>[point,current = value[point] ?? current])) as Resolved<T>;
}

export function responsiveStyle<T>(name:string, values:Resolved<T>, encode:(value:T)=>string): CSSProperties {
  return Object.fromEntries(points.map(point=>[`--craft-layout-${name}-${point}`,encode(values[point])])) as CSSProperties;
}

export const spaceValue = (value:CraftSpacing):string => value === 0 ? "0px" : `var(--craft-space-${value})`;
export const spacingStyle = (name:string, value:CraftResponsive<CraftSpacing> | undefined, fallback:CraftSpacing) =>
  responsiveStyle(name,resolveResponsive(value,fallback),spaceValue);

export function numericColumn(value:CraftColumns):number {
  return Number.isInteger(value) ? Math.min(12,Math.max(1,value)) : 1;
}

export function layoutClass(name:string, className?:string):string {
  return className ? `${name} ${className}` : name;
}
