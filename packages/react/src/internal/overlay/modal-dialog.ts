import { useEffect, useLayoutEffect, useRef, type Ref, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import { useComposedRefs } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../busy.js";
import { observeDialogCommands } from "./dialog-commands.js";

type ModalDialogOptions = {
  nativeCommands?: boolean | undefined;
  open: boolean;
  setOpen: (open: boolean) => void;
  ref?: Ref<HTMLDialogElement> | undefined;
  onCancel?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
  onClose?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
};

/**
 * Keeps a native `<dialog>` in sync with an owner's open state (Dialog, Drawer, Tour):
 * `showModal()` on open, `close()` on close, focus restored to the previously focused
 * element, and Escape / native close routed back through `setOpen(false)`.

 * Inside a busy region the native modal waits unless the user just asked for it:
 * `showModal()` always moves focus, so a dialog that opens on its own stays unshown
 * until the region settles, then opens and takes focus as usual.
 * Spread the returned `ref`, `onCancel` and `onClose` on the dialog element.
 */
export function useModalDialog({
  nativeCommands,
  onCancel,
  onClose,
  open,
  ref,
  setOpen,
}: ModalDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const dismissingRef = useRef(false);
  const wasOpenRef = useRef(false);
  const managedOpen = useRef(open);
  const ignoredCloseEvents = useRef(0);
  const directCloseValue = useRef<string | undefined>(undefined);
  const composedRef = useComposedRefs(dialogRef, ref);
  const busy = useBusy();

  useLayoutEffect(() => {
    managedOpen.current = open;
    const element = dialogRef.current;
    if (!nativeCommands || element?.localName !== "dialog") return;
    return observeDialogCommands(element, (nextOpen, previousFocus, previousValue) => {
      if (managedOpen.current === nextOpen) return;
      if (nextOpen) {
        restoreFocusRef.current = previousFocus;
        wasOpenRef.current = true;
        directCloseValue.current = undefined;
      } else {
        directCloseValue.current = element.returnValue;
      }
      flushSync(() => setOpen(nextOpen));
      if (managedOpen.current === nextOpen) return;

      // Native cancellation is settled. Roll back a change the owner has
      // not accepted yet, before the next paint or queued close event.
      ignoredCloseEvents.current += 1;
      if (nextOpen) {
        wasOpenRef.current = false;
        element.close();
        previousFocus?.focus();
      } else {
        element.returnValue = previousValue;
        element.showModal();
        if (previousFocus && element.contains(previousFocus)) previousFocus.focus();
      }
    });
  });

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
    if (element.open && typeof element.close === "function") element.close();
    else element.removeAttribute("open");
    restoreFocusRef.current?.focus();
    if (directCloseValue.current !== undefined) element.returnValue = directCloseValue.current;
    directCloseValue.current = undefined;
  }, [open, busy]);

  return {
    ref: composedRef,
    onCancel(event: SyntheticEvent<HTMLDialogElement>) {
      // React bubbles a nested dialog's cancel through the tree; only this dialog's own counts.
      if (event.target !== event.currentTarget) return;
      onCancel?.(event);
      if (event.defaultPrevented) return;
      // Keep the native element synchronized with controlled state. The state owner decides
      // whether the request is accepted; a rejected request must leave the dialog open.
      event.preventDefault();
      directCloseValue.current = undefined;
      dismissingRef.current = true;
      setOpen(false);
      queueMicrotask(() => {
        dismissingRef.current = false;
      });
    },
    onClose(event: SyntheticEvent<HTMLDialogElement>) {
      // Likewise a nested dialog's close must not close or refocus this one.
      if (event.target !== event.currentTarget) return;
      if (ignoredCloseEvents.current > 0) {
        ignoredCloseEvents.current -= 1;
        return;
      }
      onClose?.(event);
      if (open && !dismissingRef.current) setOpen(false);
      restoreFocusRef.current?.focus();
    },
  };
}
