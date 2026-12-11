import { expect } from "vitest";
import { type Locator } from "vitest/browser";
import {
  expectAttribute,
  expectGone,
  expectNamed,
  focus,
  press,
  referenced,
  tabTo,
  type Pattern,
} from "../harness.js";

type DisclosureSubject = {
  button: Locator;
  /** The content, or something inside it, hidden to begin with. */
  content: Locator;
};

export const disclosure = {
  title: "Disclosure",
  path: "disclosure",
  checks: {
    "the control is a named button": async ({ button }) => {
      await expect.element(button).toHaveRole("button");
      await expectNamed(button);
    },
    "aria-expanded follows the content": async ({ button, content }) => {
      await expectAttribute(button, "aria-expanded", "false");
      await expectGone(content);
      await tabTo(button);
      await press("{Enter}");
      await expect.element(content).toBeVisible();
      await expectAttribute(button, "aria-expanded", "true");
    },
    "Enter shows and hides the content": async ({ button, content }) => {
      await tabTo(button);
      await press("{Enter}");
      await expect.element(content).toBeVisible();
      focus(button);
      await press("{Enter}");
      await expectGone(content);
    },
    "Space shows and hides the content": async ({ button, content }) => {
      await tabTo(button);
      await press(" ");
      await expect.element(content).toBeVisible();
      focus(button);
      await press(" ");
      await expectGone(content);
    },
    "optional: aria-controls points at the content": async ({ button, content }) => {
      await tabTo(button);
      await press("{Enter}");
      await expect.element(content).toBeVisible();
      const controlled = referenced(button.element(), "aria-controls")[0];
      expect(controlled?.contains(content.element())).toBe(true);
    },
  },
} satisfies Pattern<DisclosureSubject>;
