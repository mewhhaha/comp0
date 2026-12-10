/**
 * Let the browser finish command dispatch and beforetoggle first. An open
 * attribute mutation confirms the default action happened, before the native
 * close event is delivered in a later task.
 */
export function observeDialogCommands(
  dialog: HTMLDialogElement,
  changed: (open: boolean, previousFocus: HTMLElement | null, previousValue: string) => void,
) {
  function onCommand(nativeEvent: Event) {
    const event = nativeEvent as CommandEvent;
    if (event.defaultPrevented || event.target !== dialog) return;
    if (event.command !== "show-modal" && event.command !== "close") return;
    const nextOpen = event.command === "show-modal";
    if (dialog.open === nextOpen) return;

    const document = dialog.ownerDocument;
    const view = document.defaultView;
    if (!view) return;
    const focus = document.activeElement;
    const previousFocus = focus instanceof view.HTMLElement ? focus : null;
    const previousValue = dialog.returnValue;
    const observer = new view.MutationObserver(() => {
      observer.disconnect();
      if (!event.defaultPrevented && dialog.isConnected && dialog.open === nextOpen) {
        changed(nextOpen, previousFocus, previousValue);
      }
    });
    observer.observe(dialog, { attributeFilter: ["open"] });
    view.setTimeout(() => observer.disconnect(), 0);
  }
  dialog.addEventListener("command", onCommand);
  return () => dialog.removeEventListener("command", onCommand);
}
