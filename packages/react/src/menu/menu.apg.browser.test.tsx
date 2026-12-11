import { page } from "vitest/browser";
import { describeApg, press, tabTo } from "../../test/apg/harness.js";
import { menu, menuButton, submenu } from "../../test/apg/patterns/menu.js";
import { Menu, MenuItem, MenuList, MenuPopover, MenuTrigger } from "../index.js";

const trigger = page.getByRole("button", { name: "Actions" });

async function open() {
  await tabTo(trigger);
  await press("{Enter}");
}

const flat = {
  ui: (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuPopover>
        <MenuList aria-label="Actions">
          <MenuItem>Archive</MenuItem>
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Rename</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  ),
  menu: page.getByRole("menu", { name: "Actions" }),
  items: ["Archive", "Duplicate", "Rename"].map((name) => page.getByRole("menuitem", { name })),
};

describeApg("Menu", menuButton, {
  ui: flat.ui,
  subject: { button: trigger, menu: flat.menu, items: flat.items },
});

describeApg("Menu", menu, {
  ui: flat.ui,
  subject: { open, opener: trigger, menu: flat.menu, items: flat.items },
});

describeApg("Submenu", submenu, {
  ui: (
    <Menu>
      <MenuTrigger>Actions</MenuTrigger>
      <MenuPopover>
        <MenuList aria-label="Actions">
          <MenuItem>Archive</MenuItem>
          <Menu>
            <MenuTrigger>Share</MenuTrigger>
            <MenuPopover>
              <MenuList aria-label="Share">
                <MenuItem>Email</MenuItem>
                <MenuItem>Copy link</MenuItem>
              </MenuList>
            </MenuPopover>
          </Menu>
        </MenuList>
      </MenuPopover>
    </Menu>
  ),
  subject: {
    open,
    parent: page.getByRole("menuitem", { name: "Share" }),
    submenu: page.getByRole("menu", { name: "Share" }),
    item: page.getByRole("menuitem", { name: "Email" }),
  },
});
