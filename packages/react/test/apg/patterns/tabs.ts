import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  expectAttribute,
  expectFocus,
  expectNamed,
  focus,
  press,
  referenced,
  tabInto,
  type Pattern,
} from "../harness.js";

type TabsSubject = {
  list: Locator;
  /** At least three enabled tabs, the first one active. */
  tabs: Locator[];
  vertical?: boolean;
};

export const tabs = {
  title: "Tabs",
  path: "tabs",
  checks: {
    "the tab list is named and holds the tabs": async ({ list, tabs }) => {
      await expect.element(list).toHaveRole("tablist");
      await expectNamed(list);
      for (const tab of tabs) {
        await expect.element(tab).toHaveRole("tab");
        expect(list.element().contains(tab.element())).toBe(true);
      }
    },
    "only the active tab is aria-selected": async ({ tabs }) => {
      await expectAttribute(tabs[0]!, "aria-selected", "true");
      for (const tab of tabs.slice(1)) await expectAttribute(tab, "aria-selected", "false");
    },
    "each tab controls the panel it names": async ({ tabs }) => {
      for (const tab of tabs) {
        await userEvent.click(tab);
        const panel = referenced(tab.element(), "aria-controls")[0];
        expect(panel?.getAttribute("role")).toBe("tabpanel");
        expect(referenced(panel!, "aria-labelledby")).toEqual([tab.element()]);
      }
    },
    "Tab enters on the active tab and leaves the list": async ({ list, tabs }) => {
      await userEvent.click(tabs[1]!);
      await tabInto();
      await expectFocus(tabs[1]!);
      await userEvent.tab();
      await expect.poll(() => list.element().contains(document.activeElement)).toBe(false);
    },
    "the next and previous arrows move between tabs and wrap": async ({ tabs, vertical }) => {
      const [previous, next] = arrows(vertical);
      focus(tabs[0]!);
      await press(next);
      await expectFocus(tabs[1]!);
      await press(previous + previous);
      await expectFocus(tabs.at(-1)!);
      await press(next);
      await expectFocus(tabs[0]!);
    },
    "optional: Home and End move to the first and last tab": async ({ tabs }) => {
      focus(tabs[0]!);
      await press("{End}");
      await expectFocus(tabs.at(-1)!);
      await press("{Home}");
      await expectFocus(tabs[0]!);
    },
    "optional: focusing a tab activates it": async ({ tabs, vertical }) => {
      focus(tabs[0]!);
      await press(arrows(vertical)[1]);
      await expectAttribute(tabs[1]!, "aria-selected", "true");
      await expectAttribute(tabs[0]!, "aria-selected", "false");
    },
    "aria-orientation is right, and the other axis's arrows do nothing": async ({
      list,
      tabs,
      vertical,
    }) => {
      const orientation = list.element().getAttribute("aria-orientation") ?? "horizontal";
      expect(orientation).toBe(vertical ? "vertical" : "horizontal");
      focus(tabs[0]!);
      await press(arrows(!vertical)[1]);
      await expectFocus(tabs[0]!);
    },
  },
} satisfies Pattern<TabsSubject>;

function arrows(vertical = false): [previous: string, next: string] {
  return vertical ? ["{ArrowUp}", "{ArrowDown}"] : ["{ArrowLeft}", "{ArrowRight}"];
}
