import { useEffect, useRef, useState, type Ref, type SyntheticEvent } from "react";
import { useComposedRefs, useEventCallback } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../busy.js";
import { listenDialogCommands } from "./dialog-commands.js";

type ModalDialogOptions = {
  open: boolean;
  setOpen: (open: boolean) => void;
  ref?: Ref<HTMLDialogElement> | undefined;
  onCancel?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
  onClose?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
};

/**
 * Keeps a native `<dialog>` in sync with an owner's open state (Dialog, Drawer, Tour):
 * `showModal()` on open, `close()` on close, focus restored to the previously focused
 * element, and Escape / native close routed back through `setOpen(false)`. Native invoker
 * commands aimed at the dialog are routed the same way, so the owner can reject them.

 * Inside a busy region the native modal waits unless the user just asked for it:
 * `showModal()` always moves focus, so a dialog that opens on its own stays unshown
 * until the region settles, then opens and takes focus as usual.
 * Spread the returned `ref`, `onCancel` and `onClose` on the dialog element.
 */
export function useModalDialog({ onCancel, onClose, open, ref, setOpen }: ModalDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  // The first close request in flight, applied once the owner accepts it. Whether a request is
  // pending is the object, not its value, because an invoker may carry no value.
  const pendingCloseRef = useRef<{ value: string | undefined } | null>(null);
  const requestCloseRef = useRef<{ invoker: HTMLElement | null } | null>(null);
  const dismissingRef = useRef(false);
  const wasOpenRef = useRef(false);
  const composedRef = useComposedRefs(dialogRef, setDialog, ref);
  const busy = useBusy();

  const isOpen = useEventCallback(() => open);
  const requestOpen = useEventCallback(() => setOpen(true));
  const onCloseCommand = useEventCallback((invoker: HTMLElement | null) => {
    if (!pendingCloseRef.current) pendingCloseRef.current = { value: invokerValue(invoker) };
    setOpen(false);
  });
  const onRequestCloseCommand = useEventCallback((invoker: HTMLElement | null) => {
    const request = { invoker };
    requestCloseRef.current = request;
    // The cancel event is synchronous with the command. A command another listener cancelled
    // produces none, so the request must not wait for a later Escape.
    setTimeout(() => {
      if (requestCloseRef.current === request) requestCloseRef.current = null;
    }, 0);
  });

  useEffect(() => {
    if (dialog?.localName !== "dialog") return;
    return listenDialogCommands(dialog, {
      isOpen,
      open: requestOpen,
      close: onCloseCommand,
      requestClose: onRequestCloseCommand,
    });
  }, [dialog, isOpen, requestOpen, onCloseCommand, onRequestCloseCommand]);

  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;
    if (open) {
      if (!wasOpenRef.current) {
        if (!mayMoveFocus(busy)) return;
        const activeElement = element.ownerDocument.activeElement;
        const ownerWindow = element.ownerDocument.defaultView;
        restoreFocusRef.current =
          ownerWindow && activeElement instanceof ownerWindow.HTMLElement ? activeElement : null;
      }
      wasOpenRef.current = true;
      if (!element.open && typeof element.showModal === "function") element.showModal();
      else element.setAttribute("open", "");
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    if (element.open && typeof element.close === "function")
      element.close(pendingCloseRef.current?.value);
    else element.removeAttribute("open");
    pendingCloseRef.current = null;
    restoreFocusRef.current?.focus();
  }, [open, busy]);

  return {
    ref: composedRef,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      // React bubbles a nested dialog's cancel through the tree; only this dialog's own counts.
      if (event.target !== event.currentTarget) return;
      // The invoker's value is read after the command's listeners ran and before cancel's.
      // Escape and other dismissals carry none and drop a result left by a request nobody
      // accepted. A veto drops only what this request added.
      const request = requestCloseRef.current;
      requestCloseRef.current = null;
      const added = request !== null && !pendingCloseRef.current;
      if (!request) pendingCloseRef.current = null;
      else if (added) pendingCloseRef.current = { value: invokerValue(request.invoker) };
      onCancel?.(event);
      if (event.defaultPrevented) {
        if (added) pendingCloseRef.current = null;
        return;
      }
      // Keep the native element synchronized with controlled state. The state owner decides
      // whether the request is accepted; a rejected request must leave the dialog open.
      event.preventDefault();
      dismissingRef.current = true;
      setOpen(false);
      queueMicrotask(() => {
        dismissingRef.current = false;
      });
    },
    onClose(event: SyntheticEvent<HTMLDialogElement>) {
      // Likewise a nested dialog's close must not close or refocus this one.
      if (event.target !== event.currentTarget) return;
      // Close events are delivered in a later task. A dialog that is open again belongs to a
      // newer request, so the earlier event has nothing to report.
      if (event.currentTarget.open) return;
      onClose?.(event);
      // A close the owner requested was already applied by the effect above.
      if (!wasOpenRef.current) return;
      pendingCloseRef.current = null;
      if (open && !dismissingRef.current) setOpen(false);
      restoreFocusRef.current?.focus();
    },
  };
}

function invokerValue(source: HTMLElement | null) {
  return source?.getAttribute("value") ?? undefined;
}
