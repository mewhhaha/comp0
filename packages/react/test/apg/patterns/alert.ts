import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectFocus, press, tabTo, type Pattern } from "../harness.js";

type AlertSubject = {
  /** A button that makes the alert appear. */
  trigger: Locator;
  alert: Locator;
};

export const alert = {
  title: "Alert",
  path: "alert",
  checks: {
    "appearing has the alert role and leaves focus alone": async ({ trigger, alert }) => {
      await tabTo(trigger);
      await press("{Enter}");
      await expect.element(alert).toHaveRole("alert");
      await expect.element(alert).toBeVisible();
      await expectFocus(trigger);
    },
  },
} satisfies Pattern<AlertSubject>;
