import type {CraftResponsive,CraftSpacing} from "./responsive.js";
import {layoutClass,spacingStyle} from "./responsive.js";

export interface CraftDividerProps {
  orientation?: "horizontal" | "vertical";
  spacing?: CraftResponsive<CraftSpacing>;
  decorative?: boolean;
  className?: string;
}
export function CraftDivider({orientation="horizontal",spacing=0,decorative=false,className}:CraftDividerProps) {
  return <div className={layoutClass("craft-divider",className)} data-orientation={orientation}
    role={decorative?undefined:"separator"} aria-orientation={decorative?undefined:orientation}
    aria-hidden={decorative?true:undefined} style={spacingStyle("divider-space",spacing,0)}/>;
}
