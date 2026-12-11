import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectActive,
  expectAttribute,
  expectGone,
  expectNamed,
  expectOneTabStop,
  focus,
  press,
  tabInto,
  type Pattern,
} from "../harness.js";

type ListboxSubject = {
  listbox: Locator;
  /** Three enabled options with different first letters, the second one selected. */
  options: Locator[];
  /** Opens a popup list box and moves into it. The default is to Tab into one on the page. */
  open?: () => Promise<void>;
};

const listboxChecks = {
  "is a named listbox holding options": async (subject) => {
    await enter(subject);
    await expect.element(subject.listbox).toHaveRole("listbox");
    await expectNamed(subject.listbox);
    for (const option of subject.options) {
      await expect.element(option).toHaveRole("option");
      expect(subject.listbox.element().contains(option.element())).toBe(true);
    }
  },
  "focus enters on the selected option": async (subject) => {
    await enter(subject);
    await expectActive(subject.options[1]!);
  },
  "Down and Up move between options": async (subject) => {
    await enter(subject);
    await expectActive(subject.options[1]!);
    await press("{ArrowDown}");
    await expectActive(subject.options[2]!);
    await press("{ArrowUp}");
    await expectActive(subject.options[1]!);
  },
  "optional: Home and End move to the first and last option": async (subject) => {
    await enter(subject);
    await expectActive(subject.options[1]!);
    await press("{End}");
    await expectActive(subject.options.at(-1)!);
    await press("{Home}");
    await expectActive(subject.options[0]!);
  },
  "typing a letter moves to the option that starts with it": async (subject) => {
    await enter(subject);
    await expectActive(subject.options[1]!);
    await press(subject.options.at(-1)!.element().textContent!.trim()[0]!.toLowerCase());
    await expectActive(subject.options.at(-1)!);
  },
  "every option says whether it is selected": async (subject) => {
    await enter(subject);
    for (const [index, option] of subject.options.entries()) {
      await expectAttribute(option, "aria-selected", String(index === 1));
    }
  },
} satisfies Pattern<ListboxSubject>["checks"];

/** A list box on the page. */
export const listbox = {
  title: "Listbox",
  path: "listbox",
  checks: {
    ...listboxChecks,
    "Tab stops on it once": async ({ options }) => {
      await expectOneTabStop(options);
    },
    "Enter or Space selects only the focused option": async (subject) => {
      for (const [index, key] of [
        [0, "{Enter}"],
        [2, " "],
      ] as const) {
        focus(subject.options[index]!);
        await press(key);
        for (const [other, option] of subject.options.entries()) {
          await expectAttribute(option, "aria-selected", String(other === index));
        }
      }
    },
  },
} satisfies Pattern<ListboxSubject>;

/** A list box in a popup, which choosing an option closes. */
export const popupListbox = {
  title: "Listbox (popup)",
  path: "listbox",
  checks: {
    ...listboxChecks,
    "Enter chooses the focused option and closes": async (subject) => {
      await enter(subject);
      await expectActive(subject.options[1]!);
      await press("{End}");
      await expectActive(subject.options.at(-1)!);
      await press("{Enter}");
      await expectGone(subject.listbox);
      await enter(subject);
      await expectAttribute(subject.options.at(-1)!, "aria-selected", "true");
      await expectAttribute(subject.options[1]!, "aria-selected", "false");
    },
    "Escape closes it without choosing": async (subject) => {
      await enter(subject);
      await expectActive(subject.options[1]!);
      await press("{ArrowDown}{Escape}");
      await expectGone(subject.listbox);
      await enter(subject);
      await expectAttribute(subject.options[1]!, "aria-selected", "true");
    },
  },
} satisfies Pattern<ListboxSubject>;

async function enter({ open, listbox }: ListboxSubject) {
  await (open ?? tabInto)();
  await expect.element(listbox).toBeVisible();
}
