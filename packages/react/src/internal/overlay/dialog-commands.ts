export type DialogCommand = {
  command: "show-modal" | "close" | "request-close";
  /** The invoker button, when it is an element of the dialog's document. */
  source: HTMLElement | null;
};

/**
 * Routes the native invoker commands (`commandfor` + `command`) aimed at a dialog to its owner.
 * `show-modal` and `close` are cancelled and reported, so the owner's state performs them and may
 * reject them. `request-close` keeps its native default action, which fires `cancel` next; it is
 * only reported so the invoker's value can travel with that request.
 */
export function listenDialogCommands(
  dialog: HTMLDialogElement,
  onCommand: (command: DialogCommand) => void,
) {
  function listener(nativeEvent: Event) {
    const event = nativeEvent as CommandEvent;
    if (event.defaultPrevented || event.target !== dialog) return;
    const { command } = event;
    if (command !== "show-modal" && command !== "close" && command !== "request-close") return;
    if (command !== "request-close") event.preventDefault();
    const view = dialog.ownerDocument.defaultView;
    const source = event.source;
    onCommand({ command, source: view && source instanceof view.HTMLElement ? source : null });
  }
  dialog.addEventListener("command", listener);
  return () => dialog.removeEventListener("command", listener);
}
