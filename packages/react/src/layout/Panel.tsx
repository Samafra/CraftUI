import {useId} from "react";
import type {ReactNode} from "react";
import type {CraftLayoutProps,CraftResponsive,CraftSpacing} from "./responsive.js";
import {layoutClass,spacingStyle} from "./responsive.js";

export interface CraftPanelProps extends Omit<CraftLayoutProps,"as"> {
  as?: "div" | "section" | "article" | "aside";
  variant?: "surface" | "soft" | "outline";
  heading?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  padding?: CraftResponsive<CraftSpacing>;
  gap?: CraftResponsive<CraftSpacing>;
}

/** Semantic grouping is opt-in through as; a named section gets an accessible heading. */
export function CraftPanel({as:Element="div",variant="surface",heading,headingLevel=2,description,actions,footer,padding=6,gap=4,
  children,className,style,"aria-label":ariaLabel,"aria-labelledby":ariaLabelledby,...rest}:CraftPanelProps) {
  const headingId=useId();
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5" | "h6";
  const hasHeading = heading !== undefined && heading !== null;
  const hasHeader = hasHeading || description != null || actions != null;
  return <Element {...rest} className={layoutClass("craft-panel",className)} data-variant={variant} aria-label={ariaLabel}
    aria-labelledby={ariaLabelledby ?? (!ariaLabel && hasHeading && Element !== "div" ? headingId : undefined)}
    style={{...style,...spacingStyle("panel-padding",padding,6),...spacingStyle("panel-gap",gap,4)}}>
    {hasHeader && <div className="craft-panel-header">
      <div className="craft-panel-heading-group">
        {hasHeading && <Heading id={headingId} className="craft-panel-heading">{heading}</Heading>}
        {description != null && <div className="craft-panel-description">{description}</div>}
      </div>
      {actions != null && <div className="craft-panel-actions">{actions}</div>}
    </div>}
    <div className="craft-panel-content">{children}</div>
    {footer != null && <div className="craft-panel-footer">{footer}</div>}
  </Element>;
}
