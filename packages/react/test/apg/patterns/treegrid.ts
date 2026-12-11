import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectAttribute,
  expectGone,
  expectNamed,
  expectOneTabStop,
  press,
  type Pattern,
} from "../harness.js";

/** Two top-level rows: a closed parent, then a leaf. */
type TreegridSubject = {
  grid: Locator;
  parent: Locator;
  /** The parent's first child row. */
  child: Locator;
  leaf: Locator;
  /** Focuses the parent row, or the cell that opens it. */
  focusParent: () => Promise<void> | void;
};

export const treegrid = {
  title: "Treegrid",
  path: "treegrid",
  checks: {
    "is a named treegrid of rows": async ({ grid, parent, leaf }) => {
      await expect.element(grid).toHaveRole("treegrid");
      await expectNamed(grid);
      for (const row of [parent, leaf]) await expect.element(row).toHaveRole("row");
    },
    "rows give their level": async ({ parent, child, focusParent }) => {
      await expectAttribute(parent, "aria-level", "1");
      await focusParent();
      await press("{ArrowRight}");
      await expectAttribute(child, "aria-level", "2");
    },
    "aria-expanded is on parent rows only": async ({ parent, leaf, focusParent }) => {
      await expectAttribute(parent, "aria-expanded", "false");
      await focusParent();
      await press("{ArrowRight}");
      await expectAttribute(parent, "aria-expanded", "true");
      await expect.element(leaf).not.toHaveAttribute("aria-expanded");
    },
    "Tab stops on it once": async ({ grid }) => {
      await expectOneTabStop([grid]);
    },
    "Right opens a closed parent row and Left closes it": async (subject) => {
      await subject.focusParent();
      await press("{ArrowRight}");
      await expect.element(subject.child).toBeVisible();
      await subject.focusParent();
      await press("{ArrowLeft}");
      await expectGone(subject.child);
    },
    "Down and Up move between visible rows": async ({ parent, leaf, focusParent }) => {
      await focusParent();
      await press("{ArrowDown}");
      await expectFocusIn(leaf);
      await press("{ArrowUp}");
      await expectFocusIn(parent);
    },
    "Control+Home and Control+End move to the first and last row": async (subject) => {
      await subject.focusParent();
      await press("{Control>}{End}{/Control}");
      await expectFocusIn(subject.leaf);
      await press("{Control>}{Home}{/Control}");
      await expectFocusIn(subject.parent);
    },
  },
} satisfies Pattern<TreegridSubject>;

async function expectFocusIn(row: Locator) {
  await expect.poll(() => row.element().contains(document.activeElement)).toBe(true);
}
