import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  checkedState,
  expectAttribute,
  expectFocus,
  expectGone,
  expectNamed,
  expectOneTabStop,
  focus,
  press,
  type Pattern,
} from "../harness.js";

/** Selectable, with two root items: a closed parent, then a leaf with another first letter. */
type TreeSubject = {
  tree: Locator;
  parent: Locator;
  /** The parent's first child. */
  child: Locator;
  leaf: Locator;
};

export const treeview = {
  title: "Tree View",
  path: "treeview",
  checks: {
    "is a named tree of tree items": async ({ tree, parent, child, leaf }) => {
      await expect.element(tree).toHaveRole("tree");
      await expectNamed(tree);
      await expand(parent);
      for (const item of [parent, child, leaf]) await expect.element(item).toHaveRole("treeitem");
    },
    "aria-expanded is on the parent and not on leaves": async ({ parent, child, leaf }) => {
      await expectAttribute(parent, "aria-expanded", "false");
      await expand(parent);
      await expectAttribute(parent, "aria-expanded", "true");
      for (const item of [child, leaf]) {
        await expect.element(item).not.toHaveAttribute("aria-expanded");
      }
    },
    "Tab stops on it once": async ({ parent, leaf }) => {
      await expectOneTabStop([parent, leaf]);
    },
    "Right opens a closed parent, then moves to its first child": async ({ parent, child }) => {
      focus(parent);
      await press("{ArrowRight}");
      await expect.element(child).toBeVisible();
      await expectFocus(parent);
      await press("{ArrowRight}");
      await expectFocus(child);
    },
    "Left moves from a child to its parent, then closes it": async ({ parent, child }) => {
      await expand(parent);
      await press("{ArrowRight}");
      await expectFocus(child);
      await press("{ArrowLeft}");
      await expectFocus(parent);
      await press("{ArrowLeft}");
      await expectGone(child);
    },
    "Down and Up move between visible items": async ({ parent, child, leaf }) => {
      focus(parent);
      await press("{ArrowDown}");
      await expectFocus(leaf);
      await press("{ArrowUp}");
      await expectFocus(parent);
      await expand(parent);
      await press("{ArrowDown}");
      await expectFocus(child);
    },
    "Home and End move to the first and last visible item": async ({ parent, leaf }) => {
      focus(parent);
      await press("{End}");
      await expectFocus(leaf);
      await press("{Home}");
      await expectFocus(parent);
    },
    "typing a letter moves to the item that starts with it": async ({ parent, leaf }) => {
      focus(parent);
      await press(leaf.element().textContent!.trim()[0]!.toLowerCase());
      await expectFocus(leaf);
    },
    "Enter selects the focused item": async ({ leaf }) => {
      focus(leaf);
      await press("{Enter}");
      await expect
        .poll(() => leaf.element().getAttribute("aria-selected") ?? checkedState(leaf))
        .toBe("true");
    },
    "optional: * opens every sibling": async ({ parent, leaf, child }) => {
      focus(leaf);
      await press("*");
      await expect.element(child).toBeVisible();
      await expectAttribute(parent, "aria-expanded", "true");
    },
  },
} satisfies Pattern<TreeSubject>;

async function expand(parent: Locator) {
  focus(parent);
  await press("{ArrowRight}");
  await expectAttribute(parent, "aria-expanded", "true");
}
