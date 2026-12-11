import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { clicksFrom, expectNamed, focus, tabTo, type Pattern } from "../harness.js";

/** Point the link at a fragment, so following it stays on the test page. */
type LinkSubject = { link: Locator };

export const link = {
  title: "Link",
  path: "link",
  checks: {
    "has the link role and an accessible name": async ({ link }) => {
      await expect.element(link).toHaveRole("link");
      await expectNamed(link);
    },
    "Tab reaches it": async ({ link }) => {
      await tabTo(link);
    },
    "Enter follows it": async ({ link }) => {
      focus(link);
      expect(await clicksFrom(link, "{Enter}")).toBe(1);
    },
  },
} satisfies Pattern<LinkSubject>;
