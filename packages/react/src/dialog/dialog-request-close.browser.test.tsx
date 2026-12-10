import { act, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { invokeCommand } from "../../test/invoker-command.js";
import { cleanupRoots, render } from "../../test/render.js";
import { Dialog } from "./Dialog.js";
import { DialogContent } from "./DialogContent.js";

afterEach(cleanupRoots);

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

    await invokeCommand(invoker, dialog);

    await expect.poll(() => closed.mock.calls).toEqual([["from command"]]);
    expect(invoker.value).toBe("after cancel");
  });

  it.each(["request-close", "close"])(
    "leaves a rejected %s value out of a later close",
    async (command) => {
      const { saved, dialog, closed, setOpen } = renderControlled({ command, accept: [] });

      await invokeCommand(saved, dialog);
      expect(dialog.open).toBe(true);
      expect(dialog.returnValue).toBe("");
      await expectNoAxeViolations(dialog, "dialog after a rejected close");

      await act(async () => setOpen(false));
      expect(dialog.open).toBe(false);
      await expect.poll(() => closed.mock.calls).toEqual([[""]]);
    },
  );

  it.each(["request-close", "close"])(
    "reports the %s value of the request the owner accepted",
    async (command) => {
      const { saved, updated, dialog, closed } = renderControlled({ command, accept: ["updated"] });

      await invokeCommand(saved, dialog);
      expect(dialog.open).toBe(true);
      await invokeCommand(updated, dialog);
      await expect.poll(() => closed.mock.calls).toEqual([["updated"]]);
    },
  );

  it("lets an owner that accepts later set the return value itself", async () => {
    const { saved, dialog, closed, setOpen } = renderControlled({
      command: "request-close",
      accept: [],
    });

    await invokeCommand(saved, dialog);
    dialog.returnValue = "saved later";
    await act(async () => setOpen(false));
    await expect.poll(() => closed.mock.calls).toEqual([["saved later"]]);
  });

  it("keeps the argument of requestClose() called from JavaScript", async () => {
    const { dialog, closed } = renderControlled({ command: "close", accept: [""] });
    await act(async () => dialog.requestClose("api"));
    expect(dialog.open).toBe(false);
    await expect.poll(() => closed.mock.calls).toEqual([["api"]]);
  });

  it("drops the argument of a requestClose() that onCancel vetoed", async () => {
    const { dialog, closed, changed, setOpen } = renderControlled({
      command: "close",
      accept: [""],
      veto: true,
    });
    await act(async () => dialog.requestClose("api"));
    expect(dialog.open).toBe(true);
    expect(dialog.returnValue).toBe("");
    expect(changed).not.toHaveBeenCalled();

    await act(async () => setOpen(false));
    await expect.poll(() => closed.mock.calls).toEqual([[""]]);
  });

  it("closes an accepted dialog even if a later listener cancels the native close", async () => {
    const { saved, dialog, opener, closed } = renderControlled({
      command: "request-close",
      accept: ["saved"],
    });
    dialog.addEventListener("cancel", (event) => event.preventDefault(), { once: true });

    await invokeCommand(saved, dialog);
    await expect.poll(() => dialog.open).toBe(false);
    expect(document.activeElement).toBe(opener);
    await expect.poll(() => closed.mock.calls).toEqual([[""]]);
  });
});

/** An open controlled dialog whose owner accepts a close only from the invokers in `accept`. */
function renderControlled(options: { command: string; accept: string[]; veto?: boolean }) {
  const { command, accept, veto = false } = options;
  const changed = vi.fn();
  const closed = vi.fn();
  let setOpen!: (open: boolean) => void;
  let source = "";

  function Controlled() {
    const [open, setOpenState] = useState(false);
    setOpen = setOpenState;
    const invoker = (value: string) => (
      <button
        type="button"
        {...{ commandfor: "example-content", command }}
        onClick={() => {
          source = value;
        }}
        value={value}
      >
        {value}
      </button>
    );
    return (
      <Dialog
        id="example"
        open={open}
        onOpenChange={(next) => {
          changed(next);
          if (accept.includes(source)) setOpenState(next);
        }}
      >
        <button type="button">Opener</button>
        <DialogContent
          aria-label="Example"
          portal={false}
          onCancel={(event) => {
            if (veto) event.preventDefault();
          }}
          onClose={(event) => closed(event.currentTarget.returnValue)}
        >
          {invoker("saved")}
          {invoker("updated")}
        </DialogContent>
      </Dialog>
    );
  }

  const { container } = render(<Controlled />);
  const opener = container.querySelector("button")!;
  act(() => {
    opener.focus();
    setOpen(true);
  });
  const dialog = container.querySelector("dialog")!;
  const [saved, updated] = dialog.querySelectorAll("button");
  return { changed, closed, dialog, opener, saved: saved!, updated: updated!, setOpen };
}
