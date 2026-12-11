import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  after,
  expectChecked,
  expectFocus,
  expectNamed,
  focus,
  press,
  tabInto,
  type Pattern,
} from "../harness.js";

type RadioSubject = {
  group: Locator;
  /** At least three enabled radios, none checked. */
  radios: Locator[];
};

export const radio = {
  title: "Radio Group",
  path: "radio",
  checks: {
    "the group is a named radiogroup": async ({ group }) => {
      await expect.element(group).toHaveRole("radiogroup");
      await expectNamed(group);
    },
    "each radio has the radio role and an accessible name": async ({ radios }) => {
      for (const radio of radios) {
        await expect.element(radio).toHaveRole("radio");
        await expectNamed(radio);
      }
    },
    "Tab enters on the first radio when none is checked": async ({ radios }) => {
      await tabInto();
      await expectFocus(radios[0]!);
    },
    "Tab enters on the checked radio, and leaves the group": async ({ radios }) => {
      focus(radios[1]!);
      await press(" ");
      await expectChecked(radios[1]!, "true");
      await tabInto();
      await expectFocus(radios[1]!);
      await userEvent.tab();
      await expectFocus(after);
    },
    "Space checks the focused radio": async ({ radios }) => {
      focus(radios[0]!);
      await press(" ");
      await expectChecked(radios[0]!, "true");
    },
    "Down and Right check the next radio and wrap": async ({ radios }) => {
      for (const key of ["{ArrowDown}", "{ArrowRight}"]) {
        focus(radios[0]!);
        await press(key);
        await expectFocus(radios[1]!);
        await expectChecked(radios[1]!, "true");
        focus(radios.at(-1)!);
        await press(key);
        await expectFocus(radios[0]!);
        await expectChecked(radios[0]!, "true");
      }
    },
    "Up and Left check the previous radio and wrap": async ({ radios }) => {
      for (const key of ["{ArrowUp}", "{ArrowLeft}"]) {
        focus(radios[1]!);
        await press(key);
        await expectFocus(radios[0]!);
        await expectChecked(radios[0]!, "true");
        await press(key);
        await expectFocus(radios.at(-1)!);
        await expectChecked(radios.at(-1)!, "true");
      }
    },
  },
} satisfies Pattern<RadioSubject>;
