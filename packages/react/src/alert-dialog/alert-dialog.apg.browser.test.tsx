import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { alertDialog } from "../../test/apg/patterns/dialog.js";
import { AlertDialog, AlertDialogContent, Button, DialogTrigger } from "../index.js";

describeApg("AlertDialog", alertDialog, {
  ui: (
    <AlertDialog>
      <DialogTrigger>Delete draft</DialogTrigger>
      <AlertDialogContent aria-label="Delete draft" aria-describedby="delete-message">
        <p id="delete-message">This action cannot be undone.</p>
        <Button>Cancel</Button>
        <Button>Delete</Button>
      </AlertDialogContent>
    </AlertDialog>
  ),
  subject: {
    opener: page.getByRole("button", { name: "Delete draft" }),
    dialog: page.getByRole("alertdialog", { name: "Delete draft" }),
  },
});
