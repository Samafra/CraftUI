import {cva} from "class-variance-authority";
import type {CraftIconName} from "@craftui/icons";

export type CraftFeedbackTone="neutral"|"info"|"success"|"warning"|"error";
export type CraftFeedbackAnnouncement="off"|"polite"|"assertive";
export const feedbackTone=cva("craft-feedback-tone",{variants:{tone:{
  neutral:"craft-feedback-neutral",info:"craft-feedback-info",success:"craft-feedback-success",
  warning:"craft-feedback-warning",error:"craft-feedback-error",
}},defaultVariants:{tone:"neutral"}});
export const toneIcon:Record<CraftFeedbackTone,CraftIconName>={
  neutral:"info",info:"info",success:"check-circle",warning:"warning",error:"error",
};
