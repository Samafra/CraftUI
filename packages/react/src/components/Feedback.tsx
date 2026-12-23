import {useCraftI18n} from "../i18n.js";
import type {ReactNode} from "react";
import {CraftIcon} from "@craftui/icons";
import type {CraftIconName} from "@craftui/icons";
import {CraftIconButton} from "./IconButton.js";
import {feedbackTone,toneIcon} from "./feedbackParts.js";
import type {CraftFeedbackTone,CraftFeedbackAnnouncement} from "./feedbackParts.js";
export type {CraftFeedbackTone,CraftFeedbackAnnouncement} from "./feedbackParts.js";

interface FeedbackBase {
  id?:string;
  className?:string;
}
export interface CraftAlertProps extends FeedbackBase {
  title:string;
  children?:ReactNode;
  tone?:CraftFeedbackTone;
  icon?:CraftIconName;
  /** Static by default. Choose assertive only for urgent dynamic messages. */
  announce?:CraftFeedbackAnnouncement;
  onDismiss?:()=>void;
  dismissLabel?:string;
}
export function CraftAlert({title,children,tone="info",icon,announce="off",onDismiss,dismissLabel:customDismissLabel,id,className}:CraftAlertProps) {
  const {t}=useCraftI18n();
  const dismissLabel=customDismissLabel??t("closeAlert");
  return <div id={id} className={"craft-alert "+feedbackTone({tone})+(className?" "+className:"")}>
    <CraftIcon name={icon??toneIcon[tone]} size={20} className="craft-feedback-icon"/>
    <div className="craft-feedback-copy" role={announce==="assertive"?"alert":announce==="polite"?"status":undefined}>
      <strong className="craft-feedback-title">{title}</strong>
      {children!=null&&<div className="craft-feedback-description">{children}</div>}
    </div>
    {onDismiss&&<CraftIconButton label={dismissLabel} icon="close" variant="tertiary" size="small" onPress={onDismiss}/>}
  </div>;
}

export interface CraftBadgeProps extends FeedbackBase {
  children:ReactNode;
  tone?:CraftFeedbackTone;
  icon?:CraftIconName;
}
export function CraftBadge({children,tone="neutral",icon,id,className}:CraftBadgeProps) {
  return <span id={id} className={"craft-feedback-badge "+feedbackTone({tone})+(className?" "+className:"")}>
    {icon&&<CraftIcon name={icon} size={16}/>}<span>{children}</span>
  </span>;
}

export interface CraftEmptyStateProps extends FeedbackBase {
  title:string;
  description?:ReactNode;
  icon?:CraftIconName;
  action?:ReactNode;
}
export function CraftEmptyState({title,description,icon="layers",action,id,className}:CraftEmptyStateProps) {
  return <div id={id} className={"craft-empty-state"+(className?" "+className:"")}>
    <CraftIcon name={icon} size={32} className="craft-empty-icon"/>
    <strong className="craft-empty-title">{title}</strong>
    {description!=null&&<div className="craft-empty-description">{description}</div>}
    {action!=null&&<div className="craft-empty-actions">{action}</div>}
  </div>;
}
