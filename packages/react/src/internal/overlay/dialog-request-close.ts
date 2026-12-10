import { useLayoutEffect, useRef, useState, type RefObject } from "react";

type CloseRequest = { value: string | undefined };

/** Preserve the command value until the owner actually accepts a close. */
export function useDialogRequestCloseValue(
  dialogRef: RefObject<HTMLDialogElement | null>,
  open: boolean,
) {
  const dispatched = useRef<CommandEvent | null>(null);
  const immediate = useRef<CloseRequest | null>(null);
  const pending = useRef<CloseRequest | null>(null);
  // Stable so it does not retrigger the dialog's native synchronization.
  const [values] = useState(() => ({
    readCancel(): CloseRequest {
      const command = dispatched.current;
      dispatched.current = null;
      // The command's other listeners have run. Native request-close reads
      // the invoker value before notifying cancel handlers.
      const value =
        command && !command.defaultPrevented ? command.source?.getAttribute("value") : null;
      return { value: value ?? undefined };
    },
    recordCancel(request: CloseRequest) {
      immediate.current = request;
      // Repeated requests may be coalesced by a controlled owner. The first
      // outstanding one supplies the value when that close commits later.
      pending.current ??= request;
      setTimeout(() => {
        if (immediate.current === request) immediate.current = null;
      }, 0);
    },
  }));

  useLayoutEffect(() => {
    if (open) return;
    const element = dialogRef.current;
    const request = immediate.current ?? pending.current;
    // The modal effect closes after layout; its native close event must see
    // the value from the accepted request.
    if (element?.open && request?.value !== undefined) element.returnValue = request.value;
    immediate.current = null;
    pending.current = null;
  }, [dialogRef, open]);

  useLayoutEffect(() => {
    const element = dialogRef.current;
    if (element?.localName !== "dialog") return;
    function onCommand(nativeEvent: Event) {
      const event = nativeEvent as CommandEvent;
      if (event.target !== element || event.command !== "request-close") return;
      dispatched.current = event;
      // The command's default action dispatches cancel synchronously.
      setTimeout(() => {
        if (dispatched.current === event) dispatched.current = null;
      }, 0);
    }
    element.addEventListener("command", onCommand);
    return () => element.removeEventListener("command", onCommand);
  });

  return values;
}
