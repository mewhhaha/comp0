import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectNamed,
  expectValue,
  focus,
  numericValue,
  press,
  tabTo,
  type Pattern,
} from "../harness.js";

type SpinbuttonSubject = {
  /** Moves by 1 per arrow, and starts more than one step from either end. */
  spinbutton: Locator;
  min: number;
  max: number;
};

export const spinbutton = {
  title: "Spinbutton",
  path: "spinbutton",
  checks: {
    "has the spinbutton role and an accessible name": async ({ spinbutton }) => {
      await expect.element(spinbutton).toHaveRole("spinbutton");
      await expectNamed(spinbutton);
    },
    "Tab reaches it": async ({ spinbutton }) => {
      await tabTo(spinbutton);
    },
    "Up increases and Down decreases the value": async ({ spinbutton }) => {
      focus(spinbutton);
      const value = numericValue(spinbutton);
      await press("{ArrowUp}");
      await expect.poll(() => numericValue(spinbutton)).toBeGreaterThan(value);
      await press("{ArrowDown}");
      await expectValue(spinbutton, value);
    },
    "Home and End set the minimum and maximum": async ({ spinbutton, min, max }) => {
      focus(spinbutton);
      await press("{Home}");
      await expectValue(spinbutton, min);
      await press("{End}");
      await expectValue(spinbutton, max);
    },
    "optional: Page Up and Page Down move by more than an arrow": async ({ spinbutton }) => {
      focus(spinbutton);
      const value = numericValue(spinbutton);
      await press("{PageUp}");
      await expect.poll(() => numericValue(spinbutton)).toBeGreaterThan(value + 1);
      await press("{PageDown}");
      await expectValue(spinbutton, value);
    },
    "typing sets the value": async ({ spinbutton, max }) => {
      focus(spinbutton);
      await press("{Control>}a{/Control}" + String(max));
      await expectValue(spinbutton, max);
    },
  },
} satisfies Pattern<SpinbuttonSubject>;
