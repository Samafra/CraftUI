import { Dialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import type { ReactNode } from "react";
import { CraftButton } from "./Button.js";

export interface CraftDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
}

export function CraftDialog({ open, onOpenChange, title, children, confirmLabel = "Confirmar", cancelLabel = "Cancelar", onConfirm }: CraftDialogProps) {
  return (
    <ModalOverlay className="craft-overlay" isOpen={open} onOpenChange={onOpenChange} isDismissable>
      <Modal className="craft-modal">
        <Dialog className="craft-dialog">
          {({close}) => <>
            <Heading slot="title" className="craft-dialog-title">{title}</Heading>
            <div className="craft-dialog-body">{children}</div>
            <div className="craft-dialog-actions">
              <CraftButton variant="secondary" onPress={close}>{cancelLabel}</CraftButton>
              {onConfirm && <CraftButton onPress={() => { onConfirm(); close(); }}>{confirmLabel}</CraftButton>}
            </div>
          </>}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
