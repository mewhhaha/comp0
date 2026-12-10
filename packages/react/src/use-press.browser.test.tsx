import { mergeProps, useFocusRing, usePress } from "@comp0/core";
import { act, useRef } from "react";
import { expect, it } from "vitest";
import { commands, page, userEvent } from "vitest/browser";
import { render } from "../test/render.js";

it("clears keyboard press state when activation moves focus", async () => {
  function Example() {
    const input = useRef<HTMLInputElement>(null);
    const { focusProps } = useFocusRing<HTMLButtonElement>();
    const { pressProps, isPressed } = usePress<HTMLButtonElement>();
    return (
      <>
        <button
          {...mergeProps(focusProps, pressProps)}
          type="button"
          data-pressed={isPressed || undefined}
          onClick={() => input.current?.focus()}
        >
          Edit name
        </button>
        <input ref={input} aria-label="Name" />
      </>
    );
  }
  const { unmount } = render(<Example />);
  const button = page.getByRole("button", { name: "Edit name" });
  act(() => (button.element() as HTMLElement).focus());
  await act(async () => userEvent.keyboard("{Enter}"));
  await expect.element(page.getByRole("textbox", { name: "Name" })).toHaveFocus();
  await expect.element(button).not.toHaveAttribute("data-pressed");
  unmount();
});

it("preserves a held pointer press during a focus change", async () => {
  function Example() {
    const { pressProps, isPressed } = usePress<HTMLButtonElement>();
    return (
      <>
        <button {...pressProps} type="button" data-press="" data-pressed={isPressed || undefined}>
          Hold
        </button>
        <input aria-label="Name" />
      </>
    );
  }
  const { unmount } = render(<Example />);
  const button = page.getByRole("button", { name: "Hold" });
  await commands.pointerSequence([{ type: "move", selector: "[data-press]" }, { type: "down" }]);
  try {
    await expect.element(button).toHaveAttribute("data-pressed");
    act(() => (page.getByRole("textbox").element() as HTMLElement).focus());
    await expect.element(button).toHaveAttribute("data-pressed");
  } finally {
    await commands.pointerSequence([{ type: "up" }]);
  }
  await expect.element(button).not.toHaveAttribute("data-pressed");
  unmount();
});
