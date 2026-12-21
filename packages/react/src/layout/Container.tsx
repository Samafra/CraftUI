import type {CraftLayoutProps, CraftResponsive, CraftSpacing} from "./responsive.js";
import {layoutClass, resolveResponsive, responsiveStyle, spacingStyle} from "./responsive.js";

export type CraftContainerSize = "sm" | "md" | "lg" | "xl" | "full";
export interface CraftContainerProps extends CraftLayoutProps {
  size?: CraftResponsive<CraftContainerSize>;
  padding?: CraftResponsive<CraftSpacing>;
  centered?: boolean;
}
const widths = {sm:"36rem",md:"48rem",lg:"64rem",xl:"80rem",full:"none"} as const;

/** A width-constrained wrapper that never sets a fixed minimum viewport width. */
export function CraftContainer({as:Element="div",size="lg",padding=4,centered=true,className,style,...rest}:CraftContainerProps) {
  return <Element {...rest} className={layoutClass("craft-container",className)} data-centered={centered}
    style={{...style,...responsiveStyle("container-width",resolveResponsive(size,"lg"),value=>widths[value]),...spacingStyle("container-padding",padding,4)}}/>;
}
