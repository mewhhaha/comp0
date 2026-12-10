import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanupRoots, render } from "../../test/render.js";
import { Dialog } from "./Dialog.js";
import { DialogContent } from "./DialogContent.js";
import { DialogTrigger } from "./DialogTrigger.js";

afterEach(cleanupRoots);

function requestClose(button: HTMLButtonElement, dialog: HTMLDialogElement) {
  act(() => {
    if ("command" in HTMLButtonElement.prototype) {
      button.click();
      return;
    }
    const proceeded = dialog.dispatchEvent(
      Object.assign(new Event("command", { cancelable: true }), {
        command: "request-close",
        source: button,
      }),
    );
    if (proceeded) dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
  });
}

describe("Dialog request-close invokers", () => {
  it("preserves the value for a later accepted close without applying a vetoed value", async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    const app = (open: boolean, veto: boolean) => (
      <Dialog id="example" open={open} onOpenChange={changed}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent
          aria-label="Example"
          onCancel={(event) => {
            if (veto) event.preventDefault();
          }}
          onClose={(event) => closed(event.currentTarget.returnValue)}
        >
          <button
            type="button"
            {...{ commandfor: "example-content", command: "request-close" }}
            value={veto ? "cancelled" : "saved"}
          >
            Save and close
          </button>
        </DialogContent>
      </Dialog>
    );
    const { rerender } = render(app(true, true));
    const dialog = document.querySelector<HTMLDialogElement>("#example-content")!;
    const invoker = dialog.querySelector("button")!;
    const trigger = document.querySelector("#example-trigger")!;

    requestClose(invoker, dialog);
    expect(dialog.open).toBe(true);
    expect(changed).not.toHaveBeenCalled();
    expect(dialog.returnValue).toBe("");

    rerender(app(true, false));
    requestClose(invoker, dialog);
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(dialog.open).toBe(true);
    expect(dialog.returnValue).toBe("");

    rerender(app(false, false));
    expect(dialog.open).toBe(false);
    expect(dialog.hasAttribute("data-open")).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(dialog.returnValue).toBe("saved");
    await expect.poll(() => closed.mock.calls).toEqual([["saved"]]);
  });
});
