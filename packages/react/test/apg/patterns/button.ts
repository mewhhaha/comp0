import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  clicksFrom,
  expectAttribute,
  expectNamed,
  focus,
  press,
  tabTo,
  type Pattern,
} from "../harness.js";

type ButtonSubject = { button: Locator };

export const button = {
  title: "Button",
  path: "button",
  checks: {
    "has the button role and an accessible name": async ({ button }) => {
      await expect.element(button).toHaveRole("button");
      await expectNamed(button);
    },
    "Tab reaches it": async ({ button }) => {
      await tabTo(button);
    },
    "Enter activates it once": async ({ button }) => {
      focus(button);
      expect(await clicksFrom(button, "{Enter}")).toBe(1);
    },
    "Space activates it once": async ({ button }) => {
      focus(button);
      expect(await clicksFrom(button, " ")).toBe(1);
    },
  },
} satisfies Pattern<ButtonSubject>;

/** A two-state button that starts unpressed. */
export const toggleButton = {
  title: "Toggle button",
  path: "button",
  checks: {
    ...button.checks,
    "aria-pressed follows the state": async ({ button }) => {
      await expectAttribute(button, "aria-pressed", "false");
      focus(button);
      await press(" ");
      await expectAttribute(button, "aria-pressed", "true");
    },
    "the name stays the same when the state changes": async ({ button }) => {
      const element = button.element();
      const text = () => [element.getAttribute("aria-label"), element.textContent];
      const name = text();
      focus(button);
      await press(" ");
      await expect.poll(() => element.getAttribute("aria-pressed")).toBe("true");
      expect(text()).toEqual(name);
    },
  },
} satisfies Pattern<ButtonSubject>;
