import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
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
  it("reads the invoker value after command listeners and before cancel listeners", async () => {
    const closed = vi.fn();
    const { container } = render(
      <Dialog defaultOpen id="example">
        <DialogContent
          aria-label="Example"
          portal={false}
          onCancel={() => {
            container.querySelector("button")!.value = "after cancel";
          }}
          onClose={(event) => closed(event.currentTarget.returnValue)}
        >
          <button
            type="button"
            {...{ commandfor: "example-content", command: "request-close" }}
            value="initial"
          >
            Close
          </button>
        </DialogContent>
      </Dialog>,
    );
    const dialog = container.querySelector("dialog")!;
    const invoker = dialog.querySelector("button")!;
    await expectNoAxeViolations(dialog, "open dialog with request-close invoker");
    dialog.addEventListener(
      "command",
      () => {
        invoker.value = "from command";
      },
      { once: true },
    );

    requestClose(invoker, dialog);

    await expect.poll(() => closed.mock.calls).toEqual([["from command"]]);
    expect(invoker.value).toBe("after cancel");
  });

  it("preserves the first request value when another request arrives before a delayed close", async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    const app = (open: boolean) => (
      <Dialog id="example" open={open} onOpenChange={changed}>
        <DialogContent
          aria-label="Example"
          portal={false}
          onClose={(event) => closed(event.currentTarget.returnValue)}
        >
          <button
            type="button"
            {...{ commandfor: "example-content", command: "request-close" }}
            value="saved"
          >
            Save and close
          </button>
          <button
            type="button"
            {...{ commandfor: "example-content", command: "request-close" }}
            value="updated"
          >
            Update and close
          </button>
        </DialogContent>
      </Dialog>
    );
    const { container, rerender } = render(app(true));
    const dialog = container.querySelector("dialog")!;
    const [save, update] = dialog.querySelectorAll("button");
    await expectNoAxeViolations(dialog, "open dialog with multiple request-close invokers");
    requestClose(save!, dialog);
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    // The owner accepts the first request. Even if both requests notify it,
    // the later one must leave the pending value available for the first.
    requestClose(update!, dialog);
    expect(dialog.open).toBe(true);
    await new Promise((resolve) => setTimeout(resolve, 0));

    rerender(app(false));
    await expect.poll(() => closed.mock.calls).toEqual([["saved"]]);
  });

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
    await expectNoAxeViolations(dialog, "open dialog with request-close invoker");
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
