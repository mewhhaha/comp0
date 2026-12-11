import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import { expectNamed, focus, press, type Pattern } from "../harness.js";

type TableSubject = {
  table: Locator;
  columns: Locator[];
};

type SortableTableSubject = {
  sorted: Locator;
  unsorted: Locator;
  /** What sorts that column. */
  control: Locator;
};

export const table = {
  title: "Table",
  path: "table",
  checks: {
    "is a named table with column headers": async ({ table, columns }) => {
      await expect.element(table).toHaveRole("table");
      await expectNamed(table);
      for (const column of columns) await expect.element(column).toHaveRole("columnheader");
    },
  },
} satisfies Pattern<TableSubject>;

export const sortableTable = {
  title: "Table (sortable)",
  path: "table",
  checks: {
    "only the sorted column has aria-sort": async ({ sorted, unsorted }) => {
      await expect
        .element(sorted)
        .toHaveAttribute("aria-sort", expect.stringMatching(/^(ascending|descending)$/));
      expect(unsorted.element().getAttribute("aria-sort") ?? "none").toBe("none");
    },
    "Enter on the sort control reverses aria-sort": async ({ sorted, control }) => {
      const order = sorted.element().getAttribute("aria-sort");
      focus(control);
      await press("{Enter}");
      await expect.poll(() => sorted.element().getAttribute("aria-sort")).not.toBe(order);
    },
  },
} satisfies Pattern<SortableTableSubject>;
