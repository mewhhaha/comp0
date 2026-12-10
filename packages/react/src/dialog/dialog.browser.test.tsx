import { act, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanupRoots, render } from "../../test/render.js";
import { Dialog } from "./Dialog.js";
import { DialogContent } from "./DialogContent.js";
import { DialogTrigger } from "./DialogTrigger.js";

function Fixture({
  controlled,
  accept = false,
  cancel = false,
  onChange,
}: {
  controlled?: boolean;
  accept?: boolean;
  cancel?: boolean;
  onChange: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog
      id="details"
      {...(controlled ? { open } : {})}
      onOpenChange={(next) => {
        onChange(next);
        if (accept) setOpen(next);
      }}
    >
      <DialogTrigger>Managed open</DialogTrigger>
      <button type="button" {...{ commandfor: "details-content", command: "show-modal" }}>
        Native open
      </button>
      <DialogContent
        aria-label="Details"
        onCancel={(event) => {
          if (cancel) event.preventDefault();
        }}
      >
        <button type="button" {...{ commandfor: "details-content", command: "request-close" }}>
          Request close
        </button>
        <button type="button" {...{ commandfor: "details-content", command: "close" }} value="done">
          Native close
        </button>
      </DialogContent>
    </Dialog>
  );
}

async function invoke(button: HTMLButtonElement, dialog: HTMLDialogElement) {
  await act(async () => {
    button.focus();
    if ("command" in HTMLButtonElement.prototype) {
      button.click();
      return;
    }
    const command = button.getAttribute("command");
    if (command === "request-close") {
      dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      return;
    }
    const proceed = dialog.dispatchEvent(
      Object.assign(new Event("command", { cancelable: true }), { command, source: button }),
    );
    if (!proceed) return;
    if (command === "show-modal") dialog.showModal();
    else dialog.close(button.value);
  });
}

function dialogParts() {
  const content = document.querySelector<HTMLDialogElement>("#details-content")!;
  const trigger = document.querySelector<HTMLButtonElement>("#details-trigger")!;
  const opener = document.querySelector<HTMLButtonElement>('[command="show-modal"]')!;
  const closer = content.querySelector<HTMLButtonElement>('[command="close"]')!;
  const request = content.querySelector<HTMLButtonElement>('[command="request-close"]')!;
  const expectOpen = (open: boolean) => {
    expect(content.open).toBe(open);
    expect(content.hasAttribute("data-open")).toBe(open);
    expect(trigger.getAttribute("aria-expanded")).toBe(String(open));
  };
  return { content, opener, closer, request, expectOpen };
}

afterEach(cleanupRoots);

describe("Dialog invoker commands", () => {
  it("synchronizes the unmanaged state and honors a cancelled close request", async () => {
    const changed = vi.fn();
    render(<Fixture cancel onChange={changed} />);
    const { content, opener, closer, request, expectOpen } = dialogParts();
    expectOpen(false);

    await invoke(opener, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);
    await invoke(request, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);

    await invoke(closer, content);
    expectOpen(false);
    expect(content.returnValue).toBe("done");
    expect(changed.mock.calls).toEqual([[true], [false]]);
    expect(document.activeElement).toBe(opener);
  });

  it("lets a controlled owner accept or reject each request", async () => {
    const changed = vi.fn();
    const { rerender } = render(<Fixture controlled onChange={changed} />);
    const { content, opener, closer, request, expectOpen } = dialogParts();

    await invoke(opener, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    await invoke(opener, content);
    expect(changed.mock.calls).toEqual([[true], [true]]);
    expectOpen(true);

    rerender(<Fixture controlled onChange={changed} />);
    await invoke(closer, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true], [true], [false]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    await invoke(request, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true], [true], [false], [false]]);
    expect(document.activeElement).toBe(opener);
  });

  it("observes command cancellation and a beforetoggle veto before requesting open", async () => {
    const changed = vi.fn();
    render(<Fixture onChange={changed} />);
    const { content, opener, expectOpen } = dialogParts();

    content.addEventListener("command", (event) => event.preventDefault(), { once: true });
    await invoke(opener, content);
    expectOpen(false);
    expect(changed).not.toHaveBeenCalled();

    content.addEventListener("beforetoggle", (event) => event.preventDefault(), { once: true });
    await invoke(opener, content);
    expectOpen(false);
    expect(changed).not.toHaveBeenCalled();

    await invoke(opener, content);
    expectOpen(true);
    expect(changed).toHaveBeenCalledExactlyOnceWith(true);
  });

  it("retains a close command's value until a controlled owner accepts it", async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    const app = (open: boolean) => (
      <Dialog id="details" open={open} onOpenChange={changed}>
        <DialogTrigger>Managed open</DialogTrigger>
        <button type="button" {...{ commandfor: "details-content", command: "show-modal" }}>
          Native open
        </button>
        <DialogContent
          aria-label="Details"
          onClose={(event) => closed(event.currentTarget.returnValue)}
        >
          <button type="button" {...{ commandfor: "details-content", command: "request-close" }}>
            Request close
          </button>
          <button
            type="button"
            {...{ commandfor: "details-content", command: "close" }}
            value="done"
          >
            Native close
          </button>
        </DialogContent>
      </Dialog>
    );
    const { rerender } = render(app(true));
    const { content, closer, expectOpen } = dialogParts();

    await invoke(closer, content);
    expectOpen(true);
    expect(content.returnValue).toBe("");
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(closed).not.toHaveBeenCalled();
    rerender(app(false));
    expectOpen(false);
    expect(content.returnValue).toBe("done");
    await expect.poll(() => closed.mock.calls).toEqual([["done"]]);
  });
});
