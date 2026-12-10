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

function invoke(button: HTMLButtonElement, dialog: HTMLDialogElement) {
  act(() => {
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
    // Exercise state routing even in engines that lack the invoker command API.
    dialog.dispatchEvent(
      Object.assign(new Event("command", { cancelable: true }), { command, source: button }),
    );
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
  it("synchronizes the unmanaged state and honors a cancelled close request", () => {
    const changed = vi.fn();
    render(<Fixture cancel onChange={changed} />);
    const { content, opener, closer, request, expectOpen } = dialogParts();
    expectOpen(false);

    invoke(opener, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);
    invoke(request, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true]]);

    invoke(closer, content);
    expectOpen(false);
    expect(content.returnValue).toBe("done");
    expect(changed.mock.calls).toEqual([[true], [false]]);
    expect(document.activeElement).toBe(opener);
  });

  it("lets a controlled owner accept or reject each request", () => {
    const changed = vi.fn();
    const { rerender } = render(<Fixture controlled onChange={changed} />);
    const { content, opener, closer, request, expectOpen } = dialogParts();

    invoke(opener, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    invoke(opener, content);
    expect(changed.mock.calls).toEqual([[true], [true]]);
    expectOpen(true);

    rerender(<Fixture controlled onChange={changed} />);
    invoke(closer, content);
    expectOpen(true);
    expect(changed.mock.calls).toEqual([[true], [true], [false]]);

    rerender(<Fixture controlled accept onChange={changed} />);
    invoke(request, content);
    expectOpen(false);
    expect(changed.mock.calls).toEqual([[true], [true], [false], [false]]);
    expect(document.activeElement).toBe(opener);
  });
});
