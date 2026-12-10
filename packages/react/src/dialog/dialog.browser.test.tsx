import { act, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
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
  return { content, trigger, opener, closer, request, expectOpen };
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
    await expectNoAxeViolations(content, "dialog opened by a native command");
    await invokeCommand(request, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);
    await expectNoAxeViolations(content, "dialog after a cancelled request-close");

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

  it("lets another command listener veto an open", async () => {
    const changed = vi.fn();
    render(<Fixture onChange={changed} />);
    const { content, opener, expectOpen } = dialogParts();

    content.addEventListener("command", (event) => event.preventDefault(), { once: true });
    await invokeCommand(opener, content);
    expectOpen(false);
    expect(changed).not.toHaveBeenCalled();
  });

  it("lets a command listener added after mount veto a close", async () => {
    const changed = vi.fn();
    render(<Fixture onChange={changed} />);
    const { content, opener, closer, expectOpen } = dialogParts();
    await invokeCommand(opener, content);
    expectOpen(true);
    await invokeCommand(closer, content);
    expectOpen(false);
    await invokeCommand(opener, content);
    changed.mockClear();

    content.addEventListener("command", (event) => event.preventDefault(), { once: true });
    await invokeCommand(closer, content);
    expectOpen(true);
    expect(changed).not.toHaveBeenCalled();

    await invokeCommand(closer, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[false]]);
  });

  it("restores focus to the button that opened the dialog, not a rejected invoker", async () => {
    const changed = vi.fn();
    const { rerender } = render(<Requests open={false} onOpenChange={changed} />);
    const { content, opener, trigger, expectOpen } = dialogParts();

    await invokeCommand(opener, content);
    expect(changed.mock.calls).toEqual([[true]]);
    expectOpen(false);

    await act(async () => {
      trigger.focus();
      trigger.click();
    });
    expect(changed.mock.calls).toEqual([[true], [true]]);
    rerender(<Requests open onOpenChange={changed} />);
    expectOpen(true);
    rerender(<Requests open={false} onOpenChange={changed} />);
    expectOpen(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("does not report a vetoed request-close value on a later Escape", async () => {
    const changed = vi.fn();
    const closed = vi.fn();
    const { rerender } = render(<Requests open onOpenChange={changed} onClose={closed} />);
    const { content } = dialogParts();
    const saved = content.querySelector<HTMLButtonElement>('[value="saved"]')!;

    content.addEventListener("command", (event) => event.preventDefault(), { once: true });
    await invokeCommand(saved, content);
    expect(changed).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    expect(changed.mock.calls).toEqual([[false]]);
    rerender(<Requests open={false} onOpenChange={changed} onClose={closed} />);
    await expect.poll(() => closed.mock.calls).toEqual([[""]]);
  });

  it("keeps listening when the dialog element is replaced", async () => {
    const changed = vi.fn();
    const { rerender } = render(<Requests open={false} onOpenChange={changed} />);
    const before = document.querySelector("#details-content");
    rerender(<Requests open={false} portal={false} onOpenChange={changed} />);
    const { content, opener, expectOpen } = dialogParts();
    expect(content).not.toBe(before);

    await invokeCommand(opener, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true]]);
  });

  it("keeps the first pending close result when its invoker carries no value", async () => {
    const closed = vi.fn();
    const { rerender } = render(<Requests open onOpenChange={vi.fn()} onClose={closed} />);
    const { content, request } = dialogParts();
    const saved = content.querySelector<HTMLButtonElement>('[value="saved"]')!;

    await invokeCommand(request, content);
    await invokeCommand(saved, content);
    rerender(<Requests open={false} onOpenChange={vi.fn()} onClose={closed} />);
    await expect.poll(() => closed.mock.calls).toEqual([[""]]);
  });

  it("keeps an earlier pending result when a later request is vetoed", async () => {
    const closed = vi.fn();
    const { rerender } = render(<Requests open onOpenChange={vi.fn()} onClose={closed} />);
    const { content } = dialogParts();
    const saved = content.querySelector<HTMLButtonElement>('[value="saved"]')!;
    const other = content.querySelector<HTMLButtonElement>('[value="other"]')!;

    await invokeCommand(saved, content);
    rerender(<Requests open veto onOpenChange={vi.fn()} onClose={closed} />);
    await invokeCommand(other, content);
    rerender(<Requests open={false} onOpenChange={vi.fn()} onClose={closed} />);
    await expect.poll(() => closed.mock.calls).toEqual([["saved"]]);
  });
});

function Requests({
  open,
  portal,
  veto,
  onOpenChange,
  onClose,
}: {
  open: boolean;
  portal?: boolean;
  veto?: boolean;
  onOpenChange: (open: boolean) => void;
  onClose?: (returnValue: string) => void;
}) {
  return (
    <Dialog id="details" open={open} onOpenChange={onOpenChange}>
      <DialogTrigger>Managed open</DialogTrigger>
      <button type="button" {...{ commandfor: "details-content", command: "show-modal" }}>
        Native open
      </button>
      <DialogContent
        aria-label="Details"
        portal={portal}
        onCancel={(event) => {
          if (veto) event.preventDefault();
        }}
        onClose={(event) => onClose?.(event.currentTarget.returnValue)}
      >
        <button type="button" {...{ commandfor: "details-content", command: "request-close" }}>
          Request close
        </button>
        <button
          type="button"
          {...{ commandfor: "details-content", command: "request-close" }}
          value="saved"
        >
          Save
        </button>
        <button
          type="button"
          {...{ commandfor: "details-content", command: "request-close" }}
          value="other"
        >
          Other
        </button>
      </DialogContent>
    </Dialog>
  );
}
