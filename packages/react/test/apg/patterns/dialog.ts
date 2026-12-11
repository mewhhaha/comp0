import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  expectFocus,
  expectGone,
  expectNamed,
  press,
  referenced,
  tabTo,
  type Pattern,
} from "../harness.js";

type DialogSubject = {
  opener: Locator;
  /** Holds at least two focusable elements. */
  dialog: Locator;
};

const modal = {
  "opening moves focus inside": async ({ opener, dialog }) => {
    await open(opener, dialog);
    await expect.poll(() => dialog.element().contains(document.activeElement)).toBe(true);
  },
  "Tab and Shift+Tab never reach the page behind it": async ({ opener, dialog }) => {
    await open(opener, dialog);
    for (const shift of [false, true]) {
      for (let presses = 0; presses < 8; presses += 1) {
        await userEvent.tab({ shift });
        // A native modal hands focus to the browser's own controls (the body) at either end.
        const focused = document.activeElement;
        expect(focused === document.body || dialog.element().contains(focused)).toBe(true);
      }
    }
  },
  "Escape closes it and returns focus to the opener": async ({ opener, dialog }) => {
    await open(opener, dialog);
    await press("{Escape}");
    await expectGone(dialog);
    await expectFocus(opener);
  },
} satisfies Pattern<DialogSubject>["checks"];

async function expectNamedModal({ opener, dialog }: DialogSubject) {
  await open(opener, dialog);
  await expectNamed(dialog);
  const element = dialog.element();
  expect(element.matches("[aria-modal='true'], dialog:modal")).toBe(true);
}

export const dialog = {
  title: "Dialog (Modal)",
  path: "dialog-modal",
  checks: {
    "is a named modal dialog": async (subject) => {
      await expectNamedModal(subject);
      await expect.element(subject.dialog).toHaveRole("dialog");
    },
    ...modal,
  },
} satisfies Pattern<DialogSubject>;

export const alertDialog = {
  title: "Alert Dialog",
  path: "alertdialog",
  checks: {
    "is a named modal alertdialog": async (subject) => {
      await expectNamedModal(subject);
      await expect.element(subject.dialog).toHaveRole("alertdialog");
    },
    "aria-describedby points at the alert message": async ({ opener, dialog }) => {
      await open(opener, dialog);
      expect(referenced(dialog.element(), "aria-describedby")[0]?.textContent).toMatch(/\S/);
    },
    ...modal,
  },
} satisfies Pattern<DialogSubject>;

async function open(opener: Locator, dialog: Locator) {
  await tabTo(opener);
  await press("{Enter}");
  await expect.element(dialog).toBeVisible();
}
