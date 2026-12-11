import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  expectFocus,
  expectNamed,
  expectOneTabStop,
  press,
  shiftTabInto,
  tabInto,
  type Pattern,
} from "../harness.js";

type ToolbarSubject = {
  toolbar: Locator;
  /** At least three enabled buttons, in a horizontal toolbar. */
  controls: Locator[];
};

export const toolbar = {
  title: "Toolbar",
  path: "toolbar",
  checks: {
    "is a named toolbar": async ({ toolbar }) => {
      await expect.element(toolbar).toHaveRole("toolbar");
      await expectNamed(toolbar);
    },
    "Tab stops on it once": async ({ controls }) => {
      await expectOneTabStop(controls);
    },
    "Tab returns to the control that last had focus": async ({ controls }) => {
      await tabInto();
      await press("{ArrowRight}");
      await expectFocus(controls[1]!);
      await userEvent.tab();
      await shiftTabInto();
      await expectFocus(controls[1]!);
    },
    "Right and Left move between controls": async ({ controls }) => {
      await tabInto();
      await press("{ArrowRight}");
      await expectFocus(controls[1]!);
      await press("{ArrowLeft}");
      await expectFocus(controls[0]!);
    },
    "optional: Home and End move to the first and last control": async ({ controls }) => {
      await tabInto();
      await press("{End}");
      await expectFocus(controls.at(-1)!);
      await press("{Home}");
      await expectFocus(controls[0]!);
    },
  },
} satisfies Pattern<ToolbarSubject>;
