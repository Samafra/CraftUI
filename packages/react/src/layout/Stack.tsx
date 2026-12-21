import type {CraftLayoutProps, CraftResponsive, CraftSpacing} from "./responsive.js";
import {layoutClass, resolveResponsive, responsiveStyle, spacingStyle} from "./responsive.js";

export type CraftStackDirection = "row" | "column";
export type CraftStackAlign = "start" | "center" | "end" | "stretch" | "baseline";
export type CraftStackJustify = "start" | "center" | "end" | "between" | "around" | "evenly";
export interface CraftStackProps extends CraftLayoutProps {
  direction?: CraftResponsive<CraftStackDirection>;
  gap?: CraftResponsive<CraftSpacing>;
  align?: CraftResponsive<CraftStackAlign>;
  justify?: CraftResponsive<CraftStackJustify>;
  wrap?: CraftResponsive<boolean>;
}
const alignments = {start:"flex-start",center:"center",end:"flex-end",stretch:"stretch",baseline:"baseline"} as const;
const justifications = {start:"flex-start",center:"center",end:"flex-end",between:"space-between",around:"space-around",evenly:"space-evenly"} as const;

/** Uses CSS flex layout without reordering the DOM or introducing focusable wrappers. */
export function CraftStack({as:Element="div",direction="column",gap=3,align="stretch",justify="start",wrap=false,className,style,...rest}:CraftStackProps) {
  return <Element {...rest} className={layoutClass("craft-stack",className)}
    style={{...style,...responsiveStyle("stack-direction",resolveResponsive(direction,"column"),value=>value),
      ...spacingStyle("stack-gap",gap,3),
      ...responsiveStyle("stack-align",resolveResponsive(align,"stretch"),value=>alignments[value]),
      ...responsiveStyle("stack-justify",resolveResponsive(justify,"start"),value=>justifications[value]),
      ...responsiveStyle("stack-wrap",resolveResponsive(wrap,false),value=>value?"wrap":"nowrap")}}/>;
}
