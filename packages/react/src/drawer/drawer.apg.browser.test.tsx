import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { dialog } from "../../test/apg/patterns/dialog.js";
import { Button, Drawer, DrawerContent, DrawerTrigger } from "../index.js";

describeApg("Drawer", dialog, {
  ui: (
    <Drawer>
      <DrawerTrigger>Open settings</DrawerTrigger>
      <DrawerContent aria-label="Settings">
        <Button>Save</Button>
        <Button>Cancel</Button>
      </DrawerContent>
    </Drawer>
  ),
  subject: {
    opener: page.getByRole("button", { name: "Open settings" }),
    dialog: page.getByRole("dialog", { name: "Settings" }),
  },
});
