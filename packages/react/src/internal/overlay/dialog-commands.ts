type DialogRequests = {
  /** Whether the owner's state currently has the dialog open. */
  isOpen: () => boolean | undefined;
  /** A native open that the owner's state has not made: ask the owner instead. */
  open: () => void;
  /** The `close` command. */
  close: (invoker: HTMLElement | null) => void;
  /** The `request-close` command; the native `cancel` event follows it synchronously. */
  requestClose: (invoker: HTMLElement | null) => void;
};

/**
 * Routes native opening and invoker commands (`commandfor` + `command`) aimed at a modal dialog
 * to its owner, so the owner's state performs them and may reject them. An unrequested native
 * open is cancelled in `beforetoggle`, which runs only after every `command` listener let the
 * default action proceed, so a listener that cancels `show-modal` still vetoes it. `close` has
 * no such event, so its command is handled after every other `command` listener and left alone
 * if one cancelled it. `request-close` keeps its native default action, which fires `cancel` next.
 */
export function listenDialogCommands(dialog: HTMLDialogElement, requests: DialogRequests) {
  function onBeforeToggle(nativeEvent: Event) {
    const event = nativeEvent as ToggleEvent;
    if (event.newState !== "open" || requests.isOpen()) return;
    event.preventDefault();
    requests.open();
  }
  function onCommand(nativeEvent: Event) {
    const event = nativeEvent as CommandEvent;
    if (event.defaultPrevented || event.target !== dialog) return;
    const view = dialog.ownerDocument.defaultView;
    const invoker = view && event.source instanceof view.HTMLElement ? event.source : null;
    if (event.command === "close") {
      event.preventDefault();
      requests.close(invoker);
    } else if (event.command === "request-close") {
      requests.requestClose(invoker);
    }
  }
  function onCommandCapture(event: Event) {
    if (event.target !== dialog) return;
    // Moves the listener behind any added since, so it sees whether they cancelled the command.
    dialog.removeEventListener("command", onCommand);
    dialog.addEventListener("command", onCommand);
  }
  dialog.addEventListener("beforetoggle", onBeforeToggle);
  dialog.addEventListener("command", onCommandCapture, true);
  return () => {
    dialog.removeEventListener("beforetoggle", onBeforeToggle);
    dialog.removeEventListener("command", onCommandCapture, true);
    dialog.removeEventListener("command", onCommand);
  };
}
