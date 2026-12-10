import { useEffect, useLayoutEffect, useRef, type Ref, type SyntheticEvent } from "react";
import { flushSync } from "react-dom";
import { useComposedRefs } from "@comp0/core";
import { mayMoveFocus, useBusy } from "../busy.js";

type ModalDialogOptions = {
  nativeCommands?: boolean | undefined;
  open: boolean;
  setOpen: (open: boolean) => void;
  ref?: Ref<HTMLDialogElement> | undefined;
  onCancel?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
  onClose?: ((event: SyntheticEvent<HTMLDialogElement>) => void) | undefined;
};

function invokeDialogCommand(request: () => void, closeValue: { current: string | undefined }) {
  try {
    // Match the native command's synchronous activation, while giving a
    // controlled owner the chance to decide whether to accept the request.
    flushSync(request);
  } finally {
    closeValue.current = undefined;
  }
}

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
  const commandCloseValue = useRef<string | undefined>(undefined);
  const composedRef = useComposedRefs(dialogRef, ref);
  const busy = useBusy();

  useLayoutEffect(() => {
    const element = dialogRef.current;
    if (!nativeCommands || element?.localName !== "dialog") return;
    const onCommand = (event: Event) => {
      const { command, source } = event as CommandEvent;
      if (event.target !== element || event.defaultPrevented || !event.cancelable) return;
      // The browser turns request-close into a cancel event, which already uses
      // the owner's dismissal contract. Intercept the commands that bypass it.
      if (command !== "show-modal" && command !== "close") return;
      event.preventDefault();
      const nextOpen = command === "show-modal";
      if (element.open === nextOpen || open === nextOpen) return;

      commandCloseValue.current = nextOpen
        ? undefined
        : (source?.getAttribute("value") ?? undefined);
      invokeDialogCommand(() => setOpen(nextOpen), commandCloseValue);
    };
    element.addEventListener("command", onCommand);
    return () => element.removeEventListener("command", onCommand);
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
    if (element.open && typeof element.close === "function")
      element.close(commandCloseValue.current);
    else element.removeAttribute("open");
    restoreFocusRef.current?.focus();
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
      dismissingRef.current = true;
      setOpen(false);
      queueMicrotask(() => {
        dismissingRef.current = false;
      });
    },
    onClose(event: SyntheticEvent<HTMLDialogElement>) {
      // Likewise a nested dialog's close must not close or refocus this one.
      if (event.target !== event.currentTarget) return;
      onClose?.(event);
      if (open && !dismissingRef.current) setOpen(false);
      restoreFocusRef.current?.focus();
    },
  };
}
