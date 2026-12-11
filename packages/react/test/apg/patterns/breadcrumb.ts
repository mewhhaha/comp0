import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectAttribute, expectNamed, type Pattern } from "../harness.js";

type BreadcrumbSubject = { navigation: Locator; current: Locator };

export const breadcrumb = {
  title: "Breadcrumb",
  path: "breadcrumb",
  checks: {
    "is a named navigation landmark": async ({ navigation }) => {
      await expect.element(navigation).toHaveRole("navigation");
      await expectNamed(navigation);
    },
    "only the current page has aria-current": async ({ navigation, current }) => {
      await expectAttribute(current, "aria-current", "page");
      const marked = navigation.element().querySelectorAll("[aria-current]");
      expect([...marked]).toEqual([current.element()]);
    },
  },
} satisfies Pattern<BreadcrumbSubject>;
