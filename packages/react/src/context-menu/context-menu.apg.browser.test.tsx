import { page } from "vitest/browser";
import { describeApg, press, tabTo } from "../../test/apg/harness.js";
import { menu } from "../../test/apg/patterns/menu.js";
import { ContextMenu, ContextMenuTrigger, MenuItem, MenuList, MenuPopover } from "../index.js";

const opener = page.getByText("Attachment", { exact: true });

describeApg("ContextMenu", menu, {
  ui: (
    <ContextMenu>
      <ContextMenuTrigger tabIndex={0}>Attachment</ContextMenuTrigger>
      <MenuPopover>
        <MenuList aria-label="Attachment actions">
          <MenuItem>Download</MenuItem>
          <MenuItem>Rename</MenuItem>
          <MenuItem>Share</MenuItem>
        </MenuList>
      </MenuPopover>
    </ContextMenu>
  ),
  subject: {
    async open() {
      await tabTo(opener);
      await press("{Shift>}{F10}{/Shift}");
    },
    opener,
    menu: page.getByRole("menu", { name: "Attachment actions" }),
    items: ["Download", "Rename", "Share"].map((name) => page.getByRole("menuitem", { name })),
  },
});
