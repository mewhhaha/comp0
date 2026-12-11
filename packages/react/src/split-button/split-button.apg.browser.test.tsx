import { page } from "vitest/browser";
import { describeApg, press, tabInto } from "../../test/apg/harness.js";
import { menu } from "../../test/apg/patterns/menu.js";
import {
  Button,
  Menu,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  SplitButton,
} from "../index.js";

const opener = page.getByRole("button", { name: "More save options" });

describeApg("SplitButton menu", menu, {
  ui: (
    <SplitButton aria-label="Save">
      <Button>Save</Button>
      <Menu>
        <MenuTrigger aria-label="More save options">More</MenuTrigger>
        <MenuPopover>
          <MenuList aria-label="Save options">
            <MenuItem>Archive</MenuItem>
            <MenuItem>Duplicate</MenuItem>
            <MenuItem>Rename</MenuItem>
          </MenuList>
        </MenuPopover>
      </Menu>
    </SplitButton>
  ),
  subject: {
    async open() {
      await tabInto();
      await press("{ArrowRight}");
      await press("{Enter}");
    },
    opener,
    menu: page.getByRole("menu", { name: "Save options" }),
    items: ["Archive", "Duplicate", "Rename"].map((name) => page.getByRole("menuitem", { name })),
  },
});
