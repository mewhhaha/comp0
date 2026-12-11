import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  before,
  expectFocus,
  expectGone,
  press,
  referenced,
  tabTo,
  type Pattern,
} from "../harness.js";

type TooltipSubject = { trigger: Locator; tooltip: Locator };

export const tooltip = {
  title: "Tooltip",
  path: "tooltip",
  checks: {
    "focus shows it, as a tooltip that describes the trigger": async ({ trigger, tooltip }) => {
      await tabTo(trigger);
      await expect.element(tooltip).toBeVisible();
      await expect.element(tooltip).toHaveRole("tooltip");
      expect(referenced(trigger.element(), "aria-describedby")).toContain(tooltip.element());
    },
    "hovering shows it and leaving hides it": async ({ trigger, tooltip }) => {
      await userEvent.hover(trigger);
      await expect.element(tooltip).toBeVisible();
      await userEvent.hover(before);
      await expectGone(tooltip);
    },
    "focus stays on the trigger, and moving it hides the tooltip": async ({ trigger, tooltip }) => {
      await tabTo(trigger);
      await expect.element(tooltip).toBeVisible();
      await expectFocus(trigger);
      await userEvent.tab();
      await expectGone(tooltip);
    },
    "Escape hides it": async ({ trigger, tooltip }) => {
      await tabTo(trigger);
      await expect.element(tooltip).toBeVisible();
      await press("{Escape}");
      await expectGone(tooltip);
      await expectFocus(trigger);
    },
  },
} satisfies Pattern<TooltipSubject>;
