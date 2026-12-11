import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  before,
  expectAttribute,
  expectFocus,
  expectGone,
  focus,
  press,
  referenced,
  type Pattern,
} from "../harness.js";

type AccordionSubject = {
  /** At least two headers, all collapsed. */
  headers: Locator[];
  /** The first header's panel. */
  panel: Locator;
};

export const accordion = {
  title: "Accordion",
  path: "accordion",
  checks: {
    "each header is a button inside a heading": async ({ headers }) => {
      for (const header of headers) {
        await expect.element(header).toHaveRole("button");
        expect(header.element().closest("h1,h2,h3,h4,h5,h6,[role='heading']")).not.toBeNull();
      }
    },
    "aria-expanded follows the panel": async ({ headers, panel }) => {
      await expectAttribute(headers[0]!, "aria-expanded", "false");
      await expectGone(panel);
      focus(headers[0]!);
      await press("{Enter}");
      await expectAttribute(headers[0]!, "aria-expanded", "true");
      await expect.element(panel).toBeVisible();
    },
    "aria-controls points at the panel": async ({ headers, panel }) => {
      focus(headers[0]!);
      await press("{Enter}");
      await expect.element(panel).toBeVisible();
      expect(referenced(headers[0]!.element(), "aria-controls")).toEqual([panel.element()]);
    },
    "Space toggles the panel": async ({ headers, panel }) => {
      focus(headers[0]!);
      await press(" ");
      await expect.element(panel).toBeVisible();
    },
    "Tab visits every header": async ({ headers }) => {
      focus(before);
      for (const header of headers) {
        await userEvent.tab();
        await expectFocus(header);
      }
    },
  },
} satisfies Pattern<AccordionSubject>;
