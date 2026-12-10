import { act, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { invokeCommand } from "../../test/invoker-command.js";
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

    await invokeCommand(opener, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);
    await invokeCommand(request, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);

    await invokeCommand(closer, content);
    expectOpen(false);
    expect(content.returnValue).toBe("done");
    expect(changed.mock.calls).toEqual([[true], [false]]);
    expect(document.activeElement).toBe(opener);
  });

  it("lets a controlled owner accept or reject each request", async () => {
    const changed = vi.fn();
    const { rerender } = render(<Fixture controlled onChange={changed} />);
    const { content, opener, closer, request, expectOpen } = dialogParts();

    await invokeCommand(opener, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    await invokeCommand(opener, content);
    expect(changed.mock.calls).toEqual([[true], [true]]);
    expectOpen(true);

    rerender(<Fixture controlled onChange={changed} />);
    await invokeCommand(closer, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true], [true], [false]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    await invokeCommand(request, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true], [true], [false], [false]]);
    expect(document.activeElement).toBe(opener);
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

    await invokeCommand(closer, content);
    expectOpen(true);
    expect(content.returnValue).toBe("");
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(closed).not.toHaveBeenCalled();
    rerender(app(false));
    expectOpen(false);
    expect(content.returnValue).toBe("done");
    await expect.poll(() => closed.mock.calls).toEqual([["done"]]);
  });

  it("ignores a close event delivered after the dialog opened again", async () => {
    const changed = vi.fn();
    render(<Fixture onChange={changed} />);
    const { content, opener, closer, expectOpen } = dialogParts();

    await invokeCommand(opener, content);
    await invokeCommand(closer, content);
    await invokeCommand(opener, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true], [false], [true]]);

    await act(async () => {
      content.dispatchEvent(new Event("close"));
    });
    expectOpen(true);
    expect(changed).toHaveBeenCalledTimes(3);
  });

  it("keeps reporting closes after the owner rejected a native open", async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    const app = (open: boolean) => (
      <Dialog id="details" open={open} onOpenChange={changed}>
        <DialogTrigger>Managed open</DialogTrigger>
        <button type="button" {...{ commandfor: "details-content", command: "show-modal" }}>
          Native open
        </button>
        <DialogContent aria-label="Details" onClose={() => closed()}>
          <button type="button" {...{ commandfor: "details-content", command: "close" }}>
            Native close
          </button>
        </DialogContent>
      </Dialog>
    );
    const { rerender } = render(app(false));
    const { content, opener, closer, expectOpen } = dialogParts();
    const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

    await invokeCommand(opener, content);
    await settle();
    expectOpen(false);
    // The owner never saw this dialog open, so its rollback is not a close.
    expect(closed).not.toHaveBeenCalled();

    rerender(app(true));
    expectOpen(true);
    await invokeCommand(closer, content);
    await settle();
    expectOpen(true);
    expect(closed).not.toHaveBeenCalled();

    rerender(app(false));
    expectOpen(false);
    await expect.poll(() => closed.mock.calls.length).toBe(1);
  });
});
