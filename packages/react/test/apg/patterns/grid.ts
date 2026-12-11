import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectFocus,
  expectNamed,
  expectOneTabStop,
  focus,
  press,
  type Pattern,
} from "../harness.js";

type GridSubject = {
  grid: Locator;
  /** What arrow keys focus, by row: every cell, at least two rows of two. */
  cells: Locator[][];
};

type SingleColumnSubject = {
  grid: Locator;
  /** At least three focusable rows. */
  rows: Locator[];
};

export const grid = {
  title: "Grid",
  path: "grid",
  checks: {
    "is a named grid of rows and cells": async ({ grid, cells }) => {
      await expect.element(grid).toHaveRole("grid");
      await expectNamed(grid);
      for (const cell of cells.flat()) {
        const gridCell = cell.element().closest("td, th, [role='gridcell'], [role$='header']");
        expect(gridCell?.closest("tr, [role='row']")).toBeTruthy();
      }
    },
    "Tab stops on it once": async ({ grid }) => {
      await expectOneTabStop([grid]);
    },
    "Right and Left move by a cell": async (subject) => {
      await start(subject);
      await press("{ArrowRight}");
      await expectFocus(subject.cells[0]![1]!);
      await press("{ArrowLeft}");
      await expectFocus(subject.cells[0]![0]!);
    },
    "Down and Up move by a row": async (subject) => {
      await start(subject);
      await press("{ArrowDown}");
      await expectFocus(subject.cells[1]![0]!);
      await press("{ArrowUp}");
      await expectFocus(subject.cells[0]![0]!);
    },
    "Home and End move to the first and last cell of the row": async (subject) => {
      await start(subject);
      await press("{End}");
      await expectFocus(subject.cells[0]!.at(-1)!);
      await press("{Home}");
      await expectFocus(subject.cells[0]![0]!);
    },
    "Control+Home and Control+End move to the first and last cell": async (subject) => {
      await start(subject);
      await press("{Control>}{End}{/Control}");
      await expectFocus(subject.cells.at(-1)!.at(-1)!);
      await press("{Control>}{Home}{/Control}");
      await expectFocus(subject.cells[0]![0]!);
    },
  },
} satisfies Pattern<GridSubject>;

/** A grid with one cell per row, where Home and End may move between rows instead. */
export const singleColumnGrid = {
  title: "Grid (one cell per row)",
  path: "grid",
  checks: {
    "is a named grid of rows and cells": async ({ grid, rows }) => {
      await expect.element(grid).toHaveRole("grid");
      await expectNamed(grid);
      for (const row of rows) {
        await expect.element(row).toHaveRole("row");
        expect(row.element().querySelector("[role='gridcell']")).not.toBeNull();
      }
    },
    "Tab stops on it once": async ({ grid }) => {
      await expectOneTabStop([grid]);
    },
    "Down and Up move by a row": async ({ rows }) => {
      focus(rows[0]!);
      await press("{ArrowDown}");
      await expectFocus(rows[1]!);
      await press("{ArrowUp}");
      await expectFocus(rows[0]!);
    },
    "Home and End move to the first and last row": async ({ rows }) => {
      focus(rows[0]!);
      await press("{End}");
      await expectFocus(rows.at(-1)!);
      await press("{Home}");
      await expectFocus(rows[0]!);
    },
  },
} satisfies Pattern<SingleColumnSubject>;

async function start({ cells }: GridSubject) {
  focus(cells[0]![0]!);
  await expectFocus(cells[0]![0]!);
}
