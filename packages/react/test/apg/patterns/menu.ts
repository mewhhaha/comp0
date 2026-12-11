import { expect } from "vitest";
import { type Locator, userEvent } from "vitest/browser";
import {
  clicksFrom,
  expectAttribute,
  expectFocus,
  expectGone,
  expectNamed,
  expectOneTabStop,
  focus,
  press,
  tabInto,
  tabTo,
  type Pattern,
} from "../harness.js";

type MenuButtonSubject = {
  button: Locator;
  menu: Locator;
  items: Locator[];
};

type MenuSubject = {
  /** Opens the menu with the keyboard. */
  open: () => Promise<void>;
  /** What focus returns to. */
  opener: Locator;
  menu: Locator;
  /** At least three enabled items with different first letters. */
  items: Locator[];
};

type SubmenuSubject = {
  /** Opens the menu that holds the parent item. */
  open: () => Promise<void>;
  parent: Locator;
  submenu: Locator;
  /** The submenu's first item. */
  item: Locator;
};

type MenubarSubject = {
  bar: Locator;
  /** At least three enabled menus. */
  triggers: Locator[];
  /** The first menu's items, at least two. */
  items: Locator[];
};

export const menuButton = {
  title: "Menu Button",
  path: "menu-button",
  checks: {
    "is a named button that says it opens a menu": async ({ button }) => {
      await expect.element(button).toHaveRole("button");
      await expectNamed(button);
      await expect
        .element(button)
        .toHaveAttribute("aria-haspopup", expect.stringMatching(/^(menu|true)$/));
    },
    "aria-expanded follows the menu": async ({ button, menu }) => {
      expect(button.element().getAttribute("aria-expanded")).not.toBe("true");
      await tabTo(button);
      await press("{Enter}");
      await expect.element(menu).toBeVisible();
      await expectAttribute(button, "aria-expanded", "true");
    },
    "Enter opens the menu on its first item": async ({ button, items }) => {
      await tabTo(button);
      await press("{Enter}");
      await expectFocus(items[0]!);
    },
    "Space opens the menu on its first item": async ({ button, items }) => {
      await tabTo(button);
      await press(" ");
      await expectFocus(items[0]!);
    },
    "optional: Down opens the menu on its first item": async ({ button, items }) => {
      await tabTo(button);
      await press("{ArrowDown}");
      await expectFocus(items[0]!);
    },
    "optional: Up opens the menu on its last item": async ({ button, items }) => {
      await tabTo(button);
      await press("{ArrowUp}");
      await expectFocus(items.at(-1)!);
    },
  },
} satisfies Pattern<MenuButtonSubject>;

export const menu = {
  title: "Menu",
  path: "menubar",
  checks: {
    "is a named menu holding menu items": async (subject) => {
      await subject.open();
      await expect.element(subject.menu).toHaveRole("menu");
      await expectNamed(subject.menu);
      for (const item of subject.items) {
        expect(item.element().getAttribute("role")).toMatch(/^menuitem/);
        expect(subject.menu.element().contains(item.element())).toBe(true);
      }
    },
    "opening focuses the first item": async (subject) => {
      await subject.open();
      await expectFocus(subject.items[0]!);
    },
    "Down and Up move between items": async (subject) => {
      await openOnFirst(subject);
      await press("{ArrowDown}");
      await expectFocus(subject.items[1]!);
      await press("{ArrowUp}");
      await expectFocus(subject.items[0]!);
    },
    "optional: Down and Up wrap": async (subject) => {
      await openOnFirst(subject);
      await press("{ArrowUp}");
      await expectFocus(subject.items.at(-1)!);
      await press("{ArrowDown}");
      await expectFocus(subject.items[0]!);
    },
    "Home and End move to the first and last item": async (subject) => {
      await openOnFirst(subject);
      await press("{End}");
      await expectFocus(subject.items.at(-1)!);
      await press("{Home}");
      await expectFocus(subject.items[0]!);
    },
    "optional: typing a letter moves to the item that starts with it": async (subject) => {
      await openOnFirst(subject);
      const last = subject.items.at(-1)!;
      await press(last.element().textContent!.trim()[0]!.toLowerCase());
      await expectFocus(last);
    },
    "Enter activates the item and closes the menu": async (subject) => {
      await openOnFirst(subject);
      expect(await clicksFrom(subject.items[0]!, "{Enter}")).toBe(1);
      await expectGone(subject.menu);
    },
    "optional: Space activates the item and closes the menu": async (subject) => {
      await openOnFirst(subject);
      expect(await clicksFrom(subject.items[0]!, " ")).toBe(1);
      await expectGone(subject.menu);
    },
    "Escape closes the menu and returns focus to its opener": async (subject) => {
      await openOnFirst(subject);
      await press("{Escape}");
      await expectGone(subject.menu);
      await expectFocus(subject.opener);
    },
    "Tab leaves and closes the menu": async (subject) => {
      await openOnFirst(subject);
      await userEvent.tab();
      await expectGone(subject.menu);
    },
  },
} satisfies Pattern<MenuSubject>;

export const submenu = {
  title: "Menu (submenu)",
  path: "menubar",
  checks: {
    "the parent item says it opens a menu, and whether it is open": async (subject) => {
      await focusParent(subject);
      await expect
        .element(subject.parent)
        .toHaveAttribute("aria-haspopup", expect.stringMatching(/^(menu|true)$/));
      await expectAttribute(subject.parent, "aria-expanded", "false");
      await press("{ArrowRight}");
      await expect.element(subject.submenu).toBeVisible();
      await expectAttribute(subject.parent, "aria-expanded", "true");
    },
    "Right opens it on its first item": async (subject) => {
      await focusParent(subject);
      await press("{ArrowRight}");
      await expectFocus(subject.item);
    },
    "Enter opens it on its first item": async (subject) => {
      await focusParent(subject);
      await press("{Enter}");
      await expectFocus(subject.item);
    },
    "Left closes it and returns to the parent item": async (subject) => {
      await focusParent(subject);
      await press("{ArrowRight}");
      await expectFocus(subject.item);
      await press("{ArrowLeft}");
      await expectGone(subject.submenu);
      await expectFocus(subject.parent);
    },
    "Escape closes it and returns to the parent item": async (subject) => {
      await focusParent(subject);
      await press("{ArrowRight}");
      await expectFocus(subject.item);
      await press("{Escape}");
      await expectGone(subject.submenu);
      await expectFocus(subject.parent);
    },
  },
} satisfies Pattern<SubmenuSubject>;

export const menubar = {
  title: "Menubar",
  path: "menubar",
  checks: {
    "is a named menubar holding menu items": async ({ bar, triggers }) => {
      await expect.element(bar).toHaveRole("menubar");
      await expectNamed(bar);
      for (const trigger of triggers) await expect.element(trigger).toHaveRole("menuitem");
    },
    "Tab stops on it once": async ({ triggers }) => {
      await expectOneTabStop(triggers);
    },
    "Right and Left move between items and wrap": async ({ triggers }) => {
      await tabInto();
      await press("{ArrowRight}");
      await expectFocus(triggers[1]!);
      await press("{ArrowLeft}{ArrowLeft}");
      await expectFocus(triggers.at(-1)!);
      await press("{ArrowRight}");
      await expectFocus(triggers[0]!);
    },
    "Home and End move to the first and last item": async ({ triggers }) => {
      await tabInto();
      await press("{End}");
      await expectFocus(triggers.at(-1)!);
      await press("{Home}");
      await expectFocus(triggers[0]!);
    },
    "Enter, Space and Down open the menu on its first item": async ({ triggers, items }) => {
      for (const key of ["{Enter}", " ", "{ArrowDown}"]) {
        await tabInto();
        await expectFocus(triggers[0]!);
        await press(key);
        await expectFocus(items[0]!);
        await press("{Escape}");
        await expectFocus(triggers[0]!);
      }
    },
    "optional: Up opens the menu on its last item": async ({ triggers, items }) => {
      await tabInto();
      await expectFocus(triggers[0]!);
      await press("{ArrowUp}");
      await expectFocus(items.at(-1)!);
    },
    "Right and Left in a menu move to the next menu": async ({ triggers, items }) => {
      await tabInto();
      await press("{ArrowDown}");
      await expectFocus(items[0]!);
      await press("{ArrowRight}");
      await expectGone(items[0]!);
      await expectAttribute(triggers[1]!, "aria-expanded", "true");
      await press("{ArrowLeft}");
      await expectAttribute(triggers[0]!, "aria-expanded", "true");
    },
  },
} satisfies Pattern<MenubarSubject>;

async function openOnFirst(subject: MenuSubject) {
  await subject.open();
  await expectFocus(subject.items[0]!);
}

async function focusParent(subject: SubmenuSubject) {
  await subject.open();
  await expect.element(subject.parent).toBeVisible();
  focus(subject.parent);
}
