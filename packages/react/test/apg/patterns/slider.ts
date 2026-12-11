import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  expectFocus,
  expectNamed,
  expectValue,
  focus,
  numericValue,
  press,
  tabTo,
  type Pattern,
} from "../harness.js";

type SliderSubject = {
  /** Starts away from either end. */
  slider: Locator;
  min: number;
  max: number;
};

type MultiThumbSubject = {
  low: Locator;
  high: Locator;
};

export const slider = {
  title: "Slider",
  path: "slider",
  checks: {
    "has the slider role and an accessible name": async ({ slider }) => {
      await expect.element(slider).toHaveRole("slider");
      await expectNamed(slider);
    },
    "Tab reaches it": async ({ slider }) => {
      await tabTo(slider);
    },
    "Right and Up increase the value": async ({ slider }) => {
      focus(slider);
      for (const key of ["{ArrowRight}", "{ArrowUp}"]) {
        const value = numericValue(slider);
        await press(key);
        await expect.poll(() => numericValue(slider)).toBeGreaterThan(value);
      }
    },
    "Left and Down decrease the value": async ({ slider }) => {
      focus(slider);
      for (const key of ["{ArrowLeft}", "{ArrowDown}"]) {
        const value = numericValue(slider);
        await press(key);
        await expect.poll(() => numericValue(slider)).toBeLessThan(value);
      }
    },
    "Home and End set the minimum and maximum": async ({ slider, min, max }) => {
      focus(slider);
      await press("{Home}");
      await expectValue(slider, min);
      await press("{End}");
      await expectValue(slider, max);
    },
    "optional: Page Up and Page Down move by more than an arrow": async ({ slider }) => {
      focus(slider);
      const value = numericValue(slider);
      await press("{ArrowUp}");
      await expect.poll(() => numericValue(slider)).not.toBe(value);
      const step = numericValue(slider) - value;
      await press("{ArrowDown}");
      await expectValue(slider, value);
      await press("{PageUp}");
      await expect.poll(() => numericValue(slider)).toBeGreaterThan(value + step);
      await press("{PageDown}");
      await expectValue(slider, value);
    },
  },
} satisfies Pattern<SliderSubject>;

export const multiThumbSlider = {
  title: "Slider (Multi-Thumb)",
  path: "slider-multithumb",
  checks: {
    "Tab visits both thumbs, in the same order wherever they are": async ({ low, high }) => {
      focus(low);
      await press("{End}");
      focus(high);
      await press("{Home}");
      await tabTo(low);
      await userEvent.tab();
      await expectFocus(high);
    },
    "one thumb cannot pass the other": async ({ low, high }) => {
      focus(low);
      await press("{End}");
      expect(numericValue(low)).toBeLessThanOrEqual(numericValue(high));
      await press("{ArrowRight}");
      expect(numericValue(low)).toBeLessThanOrEqual(numericValue(high));
    },
    "each thumb's range ends at the other thumb": async ({ low, high }) => {
      const limit = Number(low.element().getAttribute("aria-valuemax"));
      expect(limit).toBeLessThanOrEqual(numericValue(high));
      const floor = Number(high.element().getAttribute("aria-valuemin"));
      expect(floor).toBeGreaterThanOrEqual(numericValue(low));
    },
  },
} satisfies Pattern<MultiThumbSubject>;
