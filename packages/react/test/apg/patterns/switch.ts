import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectChecked, expectNamed, focus, press, tabTo, type Pattern } from "../harness.js";

export const switchPattern = {
  title: "Switch",
  path: "switch",
  checks: {
    "has the switch role and an accessible name": async ({ control }) => {
      await expect.element(control).toHaveRole("switch");
      await expectNamed(control);
    },
    "Tab reaches it": async ({ control }) => {
      await tabTo(control);
    },
    "Space turns it on and off": async ({ control }) => {
      await expectChecked(control, "false");
      focus(control);
      await press(" ");
      await expectChecked(control, "true");
      await press(" ");
      await expectChecked(control, "false");
    },
  },
} satisfies Pattern<{ control: Locator }>;
