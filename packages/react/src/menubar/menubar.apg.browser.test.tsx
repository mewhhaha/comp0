import { page } from "vitest/browser";
import { describeApg, press, tabInto } from "../../test/apg/harness.js";
import { menu, menubar } from "../../test/apg/patterns/menu.js";
import { Menu, MenuItem, MenuList, MenuPopover, Menubar, MenuTrigger } from "../index.js";

const ui = (
  <Menubar aria-label="Notes">
    <Menu>
      <MenuTrigger>File</MenuTrigger>
      <MenuPopover>
        <MenuList aria-label="File">
          <MenuItem>New</MenuItem>
          <MenuItem>Duplicate</MenuItem>
          <MenuItem>Save</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
    <Menu>
      <MenuTrigger>Edit</MenuTrigger>
      <MenuPopover>
        <MenuList aria-label="Edit">
          <MenuItem>Undo</MenuItem>
          <MenuItem>Redo</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
    <Menu>
      <MenuTrigger>View</MenuTrigger>
      <MenuPopover>
        <MenuList aria-label="View">
          <MenuItem>Zoom</MenuItem>
        </MenuList>
      </MenuPopover>
    </Menu>
  </Menubar>
);

const triggers = ["File", "Edit", "View"].map((name) => page.getByRole("menuitem", { name }));
const items = ["New", "Duplicate", "Save"].map((name) => page.getByRole("menuitem", { name }));

describeApg("Menubar", menubar, {
  ui,
  subject: { bar: page.getByRole("menubar", { name: "Notes" }), triggers, items },
});

describeApg("Menubar menu", menu, {
  ui,
  subject: {
    async open() {
      await tabInto();
      await press("{ArrowDown}");
    },
    opener: triggers[0]!,
    menu: page.getByRole("menu", { name: "File" }),
    items,
  },
});
