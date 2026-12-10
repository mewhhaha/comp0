type DialogRequests = {
  /** Whether the owner's state currently has the dialog open. */
  isOpen: () => boolean | undefined;
  /** A native open that the owner's state has not made: ask the owner instead. */
  open: () => void;
  /** The `close` command; returns whether the owner closed, which lets the native close proceed. */
  close: () => boolean | undefined;
};

/**
 * Routes native opening and the `close` invoker command (`commandfor` + `command`) aimed at a
 * modal dialog to its owner, so the owner's state performs them and may reject them. An
 * unrequested native open is cancelled in `beforetoggle`, which runs only after every `command`
 * listener let the default action proceed, so a listener that cancels `show-modal` still vetoes
 * it. A `command` listener added after this one cannot veto `close`, which has no such event.
 * `request-close` needs nothing here: its native default action fires `cancel`.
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
    if (event.defaultPrevented || event.target !== dialog || event.command !== "close") return;
    if (!requests.close()) event.preventDefault();
  }
  dialog.addEventListener("beforetoggle", onBeforeToggle);
  dialog.addEventListener("command", onCommand);
  return () => {
    dialog.removeEventListener("beforetoggle", onBeforeToggle);
    dialog.removeEventListener("command", onCommand);
  };
}
