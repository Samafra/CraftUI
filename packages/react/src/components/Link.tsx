import {useCraftI18n} from "../i18n.js";
import {Link} from "react-aria-components";
import {cva} from "class-variance-authority";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import type {ReactNode} from "react";

export interface CraftLinkProps {
  children:ReactNode;
  /** Real URL or fragment; the application owns validation of untrusted destinations. */
  href:string;
  target?:"_self"|"_blank";
  rel?:string;
  download?:boolean|string;
  disabled?:boolean;
  current?:boolean;
  variant?:"default"|"quiet";
  startIcon?:CraftIconName;
  id?:string;
  className?:string;
  "aria-label"?:string;
  /** Accessible notice for new-tab links. */
  newTabLabel?:string;
}

const style=cva("craft-link",{variants:{variant:{default:"craft-link-default",quiet:"craft-link-quiet"}},defaultVariants:{variant:"default"}});

/** Preserve native anchor navigation (including modifier keys and context menus).
 * Explicitly prevent opener access for every new-tab link. */
export function CraftLink({children,href,target,rel,download,disabled,current,variant,startIcon,id,className,
  "aria-label":ariaLabel,newTabLabel:customNewTabLabel}:CraftLinkProps) {
  const {t}=useCraftI18n();
  const newTabLabel=customNewTabLabel??t("newTab");
  const newTab=target==="_blank";
  const safeRel=newTab?[...new Set([...(rel??"").split(/\s+/).filter(token=>token&&token.toLowerCase()!=="opener"),"noopener","noreferrer"])].join(" "):rel;
  return <Link id={id} href={href} target={target} rel={safeRel} download={download} isDisabled={disabled}
    aria-current={current?"page":undefined} aria-label={ariaLabel?(newTab?ariaLabel+" ("+newTabLabel+")":ariaLabel):undefined}
    className={style({variant})+(className?" "+className:"")}>
    {startIcon && <CraftIcon name={startIcon} size={16}/>}
    <span className="craft-link-text">{children}</span>
    {newTab && <><CraftIcon name="external-link" size={14}/>{!ariaLabel && <span className="craft-nav-sr-only"> ({newTabLabel})</span>}</>}
  </Link>;
}
