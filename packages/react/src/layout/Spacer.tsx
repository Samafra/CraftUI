import type {CraftResponsive,CraftSpacing} from "./responsive.js";
import {layoutClass,spacingStyle} from "./responsive.js";

export interface CraftSpacerProps {
  size?: CraftResponsive<CraftSpacing>;
  axis?: "inline" | "block" | "both";
  grow?: boolean;
  className?: string;
}

/** Purely visual space; grow consumes available room inside a flex parent. */
export function CraftSpacer({size=4,axis="block",grow=false,className}:CraftSpacerProps) {
  return <span aria-hidden="true" className={layoutClass("craft-spacer",className)}
    data-axis={axis} data-grow={grow} style={spacingStyle("spacer-size",size,4)}/>;
}
