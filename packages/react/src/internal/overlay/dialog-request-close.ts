import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/** Preserve the command value until the owner actually accepts a close. */
export function useDialogRequestCloseValue(
  dialogRef: RefObject<HTMLDialogElement | null>,
  open: boolean,
) {
  const dispatched = useRef<{ event: CommandEvent; value: string | undefined } | null>(null);
  const pending = useRef<string | undefined>(undefined);
  // Stable so it does not retrigger the dialog's native synchronization.
  const [values] = useState(() => ({
    recordCancel(accepted: boolean) {
      const current = dispatched.current;
      dispatched.current = null;
      if (accepted) {
        pending.current = current && !current.event.defaultPrevented ? current.value : undefined;
      }
    },
  }));

  useLayoutEffect(() => {
    if (open) return;
    const element = dialogRef.current;
    // The modal effect closes after layout; its native close event must see
    // the value from the accepted request.
    if (element?.open && pending.current !== undefined) element.returnValue = pending.current;
    pending.current = undefined;
  }, [dialogRef, open]);

  useLayoutEffect(() => {
    const element = dialogRef.current;
    if (element?.localName !== "dialog") return;
    function onCommand(nativeEvent: Event) {
      const event = nativeEvent as CommandEvent;
      if (event.target !== element || event.command !== "request-close") return;
      const request = { event, value: event.source?.getAttribute("value") ?? undefined };
      dispatched.current = request;
      // The command's default action dispatches cancel synchronously.
      setTimeout(() => {
        if (dispatched.current === request) dispatched.current = null;
      }, 0);
    }
    element.addEventListener("command", onCommand);
    return () => element.removeEventListener("command", onCommand);
  });

  return values;
}
