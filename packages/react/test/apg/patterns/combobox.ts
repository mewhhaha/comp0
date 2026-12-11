import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  activeItem,
  expectActive,
  expectAttribute,
  expectFocus,
  expectGone,
  expectNamed,
  press,
  referenced,
  tabTo,
  type Pattern,
} from "../harness.js";

type ComboboxSubject = {
  input: Locator;
  /** The listbox the input controls, closed to begin with. */
  popup: Locator;
  /** Every option, at least two. */
  options: Locator[];
  /** At least two characters that match the second option and not the first. */
  text: string;
};

export const combobox = {
  title: "Combobox",
  path: "combobox",
  checks: {
    "has the combobox role and an accessible name": async ({ input }) => {
      await expect.element(input).toHaveRole("combobox");
      await expectNamed(input);
    },
    "aria-autocomplete says suggestions are listed": async ({ input }) => {
      await expect
        .element(input)
        .toHaveAttribute("aria-autocomplete", expect.stringMatching(/^(list|both)$/));
    },
    "aria-expanded and aria-controls follow the popup": async (subject) => {
      await expectAttribute(subject.input, "aria-expanded", "false");
      await open(subject);
      await expectAttribute(subject.input, "aria-expanded", "true");
      const controlled = referenced(subject.input.element(), "aria-controls");
      expect(controlled).toEqual([subject.popup.element()]);
    },
    "Down moves through options while focus stays on the input": async (subject) => {
      await open(subject);
      for (const [index, option] of subject.options.entries()) {
        if (index > 0) await press("{ArrowDown}");
        await expectActive(option);
        await expectFocus(subject.input);
      }
    },
    "the chosen option is aria-selected": async (subject) => {
      await moveTo(subject, 1);
      await press("{Enter}");
      await expectGone(subject.popup);
      await press("{ArrowDown}");
      await expectAttribute(subject.options[1]!, "aria-selected", "true");
    },
    "Up moves to the previous option": async (subject) => {
      await moveTo(subject, 1);
      await press("{ArrowUp}");
      await expectActive(subject.options[0]!);
    },
    "Enter accepts the active option and closes": async (subject) => {
      await moveTo(subject, 1);
      const text = subject.options[1]!.element().textContent!;
      await press("{Enter}");
      await expectGone(subject.popup);
      await expect.element(subject.input).toHaveValue(text);
      await expectFocus(subject.input);
    },
    "Escape closes the popup and keeps focus": async (subject) => {
      await open(subject);
      await press("{Escape}");
      await expectGone(subject.popup);
      await expectFocus(subject.input);
    },
    "typing opens the popup and filters it": async ({ input, popup, options, text }) => {
      await tabTo(input);
      await press(text);
      await expect.element(popup).toBeVisible();
      await expect.element(options[1]!).toBeVisible();
      await expectGone(options[0]!);
    },
    "Left moves the caret while the popup is open": async (subject) => {
      await tabTo(subject.input);
      await press(subject.text);
      await expect.element(subject.popup).toBeVisible();
      await press("{ArrowDown}{ArrowLeft}");
      const input = subject.input.element() as HTMLInputElement;
      await expect.poll(() => input.selectionStart).toBe(subject.text.length - 1);
      await expectFocus(subject.input);
    },
    "Tab leaves and closes the popup": async (subject) => {
      await open(subject);
      await userEvent.tab();
      await expectGone(subject.popup);
      expect(document.activeElement).not.toBe(subject.input.element());
    },
  },
} satisfies Pattern<ComboboxSubject>;

async function open({ input, popup }: ComboboxSubject) {
  await tabTo(input);
  await press("{ArrowDown}");
  await expect.element(popup).toBeVisible();
}

async function moveTo(subject: ComboboxSubject, index: number) {
  await open(subject);
  for (let presses = 0; presses <= subject.options.length; presses += 1) {
    if (activeItem() === subject.options[index]!.element()) return;
    await press("{ArrowDown}");
  }
  await expectActive(subject.options[index]!);
}
