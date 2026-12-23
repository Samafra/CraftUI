import {useCraftI18n} from "../i18n.js";
import {useId} from "react";
import {Dialog,Heading,Modal,ModalOverlay} from "react-aria-components";
import type {ReactNode} from "react";
import {CraftButton} from "./Button.js";
import type {CraftButtonVariant} from "./Button.js";
import {CraftIconButton} from "./IconButton.js";

export type CraftDialogSize="sm"|"md"|"lg"|"xl";
export type CraftDrawerPosition="start"|"end"|"bottom";
export interface CraftDialogProps {
  open:boolean;
  onOpenChange:(open:boolean)=>void;
  title:string;
  children:ReactNode;
  description?:string;
  size?:CraftDialogSize;
  confirmLabel?:string;
  cancelLabel?:string;
  onConfirm?:()=>void;
  confirmVariant?:CraftButtonVariant;
  confirmDisabled?:boolean;
  /** Controlled in-flight state: blocks built-in dismissal and repeat confirmation. */
  confirmLoading?:boolean;
  loadingLabel?:string;
  /** Set false for validation or async work; the consumer closes on success. */
  closeOnConfirm?:boolean;
  dismissable?:boolean;
  escapeDismissable?:boolean;
  showCloseButton?:boolean;
  closeLabel?:string;
  /** Replaces the built-in footer when provided; null hides it. */
  footer?:ReactNode|((close:()=>void)=>ReactNode);
  id?:string;
  className?:string;
}
export interface CraftConfirmDialogProps extends Omit<CraftDialogProps,"children"|"onConfirm"|"footer"> {
  children?:ReactNode;
  description:string;
  onConfirm:()=>void;
}
export interface CraftDrawerProps extends CraftDialogProps {
  position?:CraftDrawerPosition;
}

interface SurfaceProps extends CraftDialogProps {
  role?:"dialog"|"alertdialog";
  position?:CraftDrawerPosition;
}
/** Use one modal shell so sizing, focus containment and dismissal policies agree. */
function ModalSurface({open,onOpenChange,title,children,description,size="md",
  confirmLabel:customConfirmLabel,cancelLabel:customCancelLabel,onConfirm,confirmVariant="primary",confirmDisabled=false,
  confirmLoading=false,loadingLabel:customLoadingLabel,closeOnConfirm=true,dismissable=true,
  escapeDismissable=true,showCloseButton=false,closeLabel:customCloseLabel,footer,
  id,className,role="dialog",position}:SurfaceProps) {
  const {t,locale}=useCraftI18n();
  const confirmLabel=customConfirmLabel??t("confirm");
  const cancelLabel=customCancelLabel??t("cancel");
  const loadingLabel=customLoadingLabel??t("processing");
  const closeLabel=customCloseLabel??t("closeDialog");
  const descriptionId=useId();
  return <ModalOverlay className={"craft-overlay"+(position?" craft-drawer-overlay":"")} data-position={position}
    isOpen={open} onOpenChange={next=>{if(next||!confirmLoading) onOpenChange(next);}}
    isDismissable={dismissable&&!confirmLoading} isKeyboardDismissDisabled={!escapeDismissable||confirmLoading}>
    <Modal className={"craft-modal"+(position?" craft-drawer":"")} data-size={size} data-position={position}>
      <Dialog lang={locale} id={id} role={role} aria-describedby={description?descriptionId:undefined}
        className={"craft-dialog"+(className?" "+className:"")}>
        {({close})=>{
          // A consumer can explicitly close a controlled dialog via its own state,
          // while the built-in UI refuses dismissal during pending work.
          const requestClose=()=>{if(!confirmLoading) close();};
          return <>
            <div className="craft-dialog-header">
              <Heading slot="title" className="craft-dialog-title">{title}</Heading>
              {showCloseButton&&<CraftIconButton label={closeLabel} icon="close" variant="tertiary" size="small"
                disabled={confirmLoading} onPress={requestClose}/>}
            </div>
            <div className="craft-dialog-body">
              {description&&<p id={descriptionId} className="craft-dialog-description">{description}</p>}
              {children}
            </div>
            {footer!==null&&<div className="craft-dialog-actions">
              {footer!==undefined?(typeof footer==="function"?footer(requestClose):footer):<>
                <CraftButton variant="secondary" disabled={confirmLoading} autoFocus={role==="alertdialog"} onPress={requestClose}>{cancelLabel}</CraftButton>
                {onConfirm&&<CraftButton variant={confirmVariant} disabled={confirmDisabled}
                  loading={confirmLoading} loadingLabel={loadingLabel} onPress={()=>{
                    if(confirmLoading||confirmDisabled) return;
                    onConfirm();
                    if(closeOnConfirm) requestClose();
                  }}>{confirmLabel}</CraftButton>}
              </>}
            </div>}
          </>;
        }}
      </Dialog>
    </Modal>
  </ModalOverlay>;
}

/** Retains the A.1 defaults, including synchronous confirm-and-close. */
export function CraftDialog(props:CraftDialogProps) {
  return <ModalSurface {...props}/>;
}

/** Explicit confirmation, initial focus on the non-destructive action. */
export function CraftConfirmDialog({children,dismissable=false,...props}:CraftConfirmDialogProps) {
  return <ModalSurface {...props} children={children} role="alertdialog" dismissable={dismissable}/>;
}

/** A modal side or bottom panel with the same interaction policy as a dialog. */
export function CraftDrawer({position="end",cancelLabel:customCancelLabel,closeLabel:customCloseLabel,...props}:CraftDrawerProps) {
  const {t}=useCraftI18n();
  const cancelLabel=customCancelLabel??t("close");
  const closeLabel=customCloseLabel??t("closeDrawer");
  return <ModalSurface {...props} position={position} cancelLabel={cancelLabel} closeLabel={closeLabel}/>;
}
