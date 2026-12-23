import {useCraftI18n} from "../i18n.js";
import {useEffect,useRef,useState} from "react";
import type {ReactElement,ReactNode} from "react";
import {DialogTrigger,Dialog,Heading,Popover,TooltipTrigger,Tooltip} from "react-aria-components";
import type {CraftIconName} from "@craftui/icons";
import {CraftButton} from "./Button.js";
import type {CraftButtonSize,CraftButtonVariant} from "./Button.js";
import {CraftIconButton} from "./IconButton.js";
import {useActionDefaults} from "./actionContext.js";

export type CraftOverlayPlacement="top"|"bottom"|"start"|"end"|"top-start"|"top-end"|"bottom-start"|"bottom-end";
const placements={
  top:"top",bottom:"bottom",start:"start",end:"end","top-start":"top start","top-end":"top end",
  "bottom-start":"bottom start","bottom-end":"bottom end",
} as const;
export interface CraftPopoverProps {
  label:string;
  title:string;
  children:ReactNode|((close:()=>void)=>ReactNode);
  open?:boolean;
  defaultOpen?:boolean;
  onOpenChange?:(open:boolean)=>void;
  disabled?:boolean;
  placement?:CraftOverlayPlacement;
  variant?:CraftButtonVariant;
  size?:CraftButtonSize;
  icon?:CraftIconName;
  iconOnly?:boolean;
  closeLabel?:string;
  id?:string;
  className?:string;
}

/** Anchored dialog for interactive content; the motor owns placement, dismissal and focus. */
export function CraftPopover({label,title,children,open,defaultOpen=false,onOpenChange,disabled,
  placement="bottom-start",variant,size,icon,iconOnly=false,closeLabel:customCloseLabel,id,className}:CraftPopoverProps) {
  const {t,locale}=useCraftI18n();
  const closeLabel=customCloseLabel??t("closePopover");
  const state=useActionDefaults({disabled,variant,size});
  const [own,setOwn]=useState(defaultOpen);
  const controlled=open!==undefined;
  const requested=open??own;
  const notified=useRef(false);
  useEffect(()=>{
    if(!state.disabled||!requested){notified.current=false;return;}
    if(!controlled) setOwn(false);
    if(!notified.current){notified.current=true;onOpenChange?.(false);}
  },[state.disabled,requested,controlled,onOpenChange]);
  const change=(next:boolean)=>{
    if(next&&state.disabled) return;
    if(!controlled) setOwn(next);
    onOpenChange?.(next);
  };
  return <DialogTrigger isOpen={!state.disabled&&requested} onOpenChange={change}>
    {iconOnly?<CraftIconButton id={id} label={label} icon={icon??"info"} variant={state.variant} size={state.size} disabled={state.disabled}/>
      :<CraftButton id={id} variant={state.variant} size={state.size} disabled={state.disabled} startIcon={icon}>{label}</CraftButton>}
    <Popover lang={locale} className={"craft-popover craft-content-popover"+(className?" "+className:"")} placement={placements[placement]}>
      <Dialog className="craft-popover-dialog">
        {({close})=><>
          <div className="craft-dialog-header">
            <Heading slot="title" className="craft-dialog-title">{title}</Heading>
            <CraftIconButton icon="close" label={closeLabel} variant="tertiary" size="small" onPress={close}/>
          </div>
          <div className="craft-popover-content">{typeof children==="function"?children(close):children}</div>
        </>}
      </Dialog>
    </Popover>
  </DialogTrigger>;
}

export interface CraftTooltipProps {
  /** A single focusable CraftUI button, icon button or link; not a disabled element. */
  children:ReactElement;
  content:string;
  placement?:CraftOverlayPlacement;
  delay?:number;
  closeDelay?:number;
  disabled?:boolean;
  className?:string;
}
/** Supplemental, non-interactive text. Essential information must not be hidden in a tooltip. */
export function CraftTooltip({children,content,placement="top",delay=700,closeDelay=100,disabled=false,className}:CraftTooltipProps) {
  const {locale}=useCraftI18n();
  return <TooltipTrigger isDisabled={disabled} delay={Math.max(0,Number.isFinite(delay)?delay:700)}
    closeDelay={Math.max(0,Number.isFinite(closeDelay)?closeDelay:100)}>
    {children}
    <Tooltip lang={locale} className={"craft-tooltip"+(className?" "+className:"")} placement={placements[placement]}>{content}</Tooltip>
  </TooltipTrigger>;
}
