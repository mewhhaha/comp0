import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectNamed,
  expectValue,
  focus,
  numericValue,
  press,
  referenced,
  tabTo,
  type Pattern,
} from "../harness.js";

type SplitterSubject = {
  /** Starts away from either end. */
  splitter: Locator;
  /** The primary pane, which the splitter resizes. */
  pane: Locator;
  /** The splitter is a horizontal bar, between panes above and below. */
  horizontal?: boolean;
};

export const windowSplitter = {
  title: "Window Splitter",
  path: "windowsplitter",
  checks: {
    "is a named separator with a value and a range": async ({ splitter }) => {
      await expect.element(splitter).toHaveRole("separator");
      await expectNamed(splitter);
      const number = (name: string) =>
        Number.parseFloat(splitter.element().getAttribute(name) ?? "");
      expect(number("aria-valuenow")).toBeGreaterThanOrEqual(number("aria-valuemin"));
      expect(number("aria-valuenow")).toBeLessThanOrEqual(number("aria-valuemax"));
    },
    "aria-controls points at the primary pane": async ({ splitter, pane }) => {
      expect(referenced(splitter.element(), "aria-controls")).toEqual([pane.element()]);
    },
    "Tab reaches it": async ({ splitter }) => {
      await tabTo(splitter);
    },
    "the arrows resize the primary pane": async ({ splitter, horizontal }) => {
      focus(splitter);
      const [smaller, larger] = horizontal
        ? ["{ArrowUp}", "{ArrowDown}"]
        : ["{ArrowLeft}", "{ArrowRight}"];
      const value = numericValue(splitter);
      await press(larger!);
      await expect.poll(() => numericValue(splitter)).toBeGreaterThan(value);
      await press(smaller!);
      await expectValue(splitter, value);
    },
    "optional: Home and End give the smallest and largest pane": async ({ splitter }) => {
      focus(splitter);
      await press("{Home}");
      await expectValue(splitter, Number(splitter.element().getAttribute("aria-valuemin")));
      await press("{End}");
      await expectValue(splitter, Number(splitter.element().getAttribute("aria-valuemax")));
    },
    "Enter collapses the primary pane and restores it": async ({ splitter }) => {
      focus(splitter);
      const value = numericValue(splitter);
      await press("{Enter}");
      await expectValue(splitter, Number(splitter.element().getAttribute("aria-valuemin")));
      await press("{Enter}");
      await expectValue(splitter, value);
    },
  },
} satisfies Pattern<SplitterSubject>;
