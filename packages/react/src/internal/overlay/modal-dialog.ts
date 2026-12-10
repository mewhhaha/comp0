import { useEffect, useRef, type Ref, type SyntheticEvent } from "react";
import { useComposedRefs, useEventCallback } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../busy.js";
import { listenDialogCommands, type DialogCommand } from "./dialog-commands.js";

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
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const invokerRef = useRef<HTMLElement | null>(null);
  // The return value of the first close request in flight, applied once the owner accepts it.
  const closeValueRef = useRef<string | undefined>(undefined);
  const requestCloseSourceRef = useRef<HTMLElement | null>(null);
  const dismissingRef = useRef(false);
  const wasOpenRef = useRef(false);
  const composedRef = useComposedRefs(dialogRef, ref);
  const busy = useBusy();

  const onCommand = useEventCallback(({ command, source }: DialogCommand) => {
    if (command === "show-modal") {
      invokerRef.current = source;
      setOpen(true);
      return;
    }
    if (command === "request-close") {
      // Its `cancel` event follows synchronously and finishes the request.
      requestCloseSourceRef.current = source;
      return;
    }
    if (closeValueRef.current === undefined) closeValueRef.current = invokerValue(source);
    setOpen(false);
  });

  useEffect(() => {
    const element = dialogRef.current;
    return element?.localName === "dialog" ? listenDialogCommands(element, onCommand) : undefined;
  }, [onCommand]);

  useEffect(() => {
    const element = dialogRef.current;
    if (!element) return;
    if (open) {
      if (!wasOpenRef.current) {
        if (!mayMoveFocus(busy)) return;
        const activeElement = element.ownerDocument.activeElement;
        const ownerWindow = element.ownerDocument.defaultView;
        restoreFocusRef.current =
          invokerRef.current ??
          (ownerWindow && activeElement instanceof ownerWindow.HTMLElement ? activeElement : null);
      }
      invokerRef.current = null;
      wasOpenRef.current = true;
      if (!element.open && typeof element.showModal === "function") element.showModal();
      else element.setAttribute("open", "");
      return;
    }
    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    if (element.open && typeof element.close === "function") element.close(closeValueRef.current);
    else element.removeAttribute("open");
    closeValueRef.current = undefined;
    restoreFocusRef.current?.focus();
  }, [open, busy]);

  return {
    ref: composedRef,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      // React bubbles a nested dialog's cancel through the tree; only this dialog's own counts.
      if (event.target !== event.currentTarget) return;
      // The invoker's value is read after the command's listeners ran and before cancel's.
      // Escape and other dismissals carry none, and drop one left by a request nobody accepted.
      const source = requestCloseSourceRef.current;
      requestCloseSourceRef.current = null;
      if (!source) closeValueRef.current = undefined;
      else if (closeValueRef.current === undefined) closeValueRef.current = invokerValue(source);
      onCancel?.(event);
      if (event.defaultPrevented) {
        closeValueRef.current = undefined;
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
      closeValueRef.current = undefined;
      if (open && !dismissingRef.current) setOpen(false);
      restoreFocusRef.current?.focus();
    },
  };
}

function invokerValue(source: HTMLElement | null) {
  return source?.getAttribute("value") ?? undefined;
}
