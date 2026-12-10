import { act } from "react";

/**
 * Activates a native invoker button (`commandfor` and `command`) the way a click does. Browsers
 * without invoker commands get the same sequence emulated: the cancelable `command` event, then
 * the default action of `show-modal`, `close`, or `request-close` (a cancelable `cancel` event
 * that closes unless prevented).
 */
export async function invokeCommand(button: HTMLButtonElement, dialog: HTMLDialogElement) {
  await act(async () => {
    button.focus();
    if ("command" in HTMLButtonElement.prototype) {
      button.click();
      return;
    }
    const command = button.getAttribute("command");
    const proceed = dialog.dispatchEvent(
      Object.assign(new Event("command", { cancelable: true }), { command, source: button }),
    );
    if (!proceed) return;
    if (command === "show-modal") dialog.showModal();
    else if (command === "close") dialog.close(button.value);
    else if (dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) dialog.close();
  });
}
