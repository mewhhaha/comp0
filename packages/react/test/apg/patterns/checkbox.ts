import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  checkedState,
  expectChecked,
  expectNamed,
  focus,
  press,
  tabTo,
  type Pattern,
} from "../harness.js";

export const checkbox = {
  title: "Checkbox",
  path: "checkbox",
  checks: {
    "has the checkbox role and an accessible name": async ({ checkbox }) => {
      await expect.element(checkbox).toHaveRole("checkbox");
      await expectNamed(checkbox);
    },
    "Tab reaches it": async ({ checkbox }) => {
      await tabTo(checkbox);
    },
    "Space checks and unchecks it": async ({ checkbox }) => {
      await expectChecked(checkbox, "false");
      focus(checkbox);
      await press(" ");
      await expectChecked(checkbox, "true");
      await press(" ");
      await expectChecked(checkbox, "false");
    },
  },
} satisfies Pattern<{ checkbox: Locator }>;

/** A labelled group of checkboxes. */
export const checkboxGroup = {
  title: "Checkbox group",
  path: "checkbox",
  checks: {
    "the group has a role and an accessible name": async ({ group }) => {
      await expect.element(group).toHaveRole("group");
      await expectNamed(group);
    },
  },
} satisfies Pattern<{ group: Locator }>;

/** A checkbox that starts partially checked. */
export const mixedCheckbox = {
  title: "Checkbox (mixed state)",
  path: "checkbox",
  checks: {
    "a partially checked checkbox is mixed": async ({ checkbox }) => {
      await expectChecked(checkbox, "mixed");
    },
    "Space leaves the mixed state": async ({ checkbox }) => {
      focus(checkbox);
      await press(" ");
      await expect.poll(() => checkedState(checkbox)).not.toBe("mixed");
    },
  },
} satisfies Pattern<{ checkbox: Locator }>;
