import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { dialog } from "../../test/apg/patterns/dialog.js";
import { Button, Dialog, DialogContent, DialogTrigger } from "../index.js";

describeApg("Dialog", dialog, {
  ui: (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent aria-label="Profile">
        <Button>Save</Button>
        <Button>Cancel</Button>
      </DialogContent>
    </Dialog>
  ),
  subject: {
    opener: page.getByRole("button", { name: "Edit profile" }),
    dialog: page.getByRole("dialog", { name: "Profile" }),
  },
});
