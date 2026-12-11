import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { toolbar } from "../../test/apg/patterns/toolbar.js";
import { Button, Toolbar } from "../index.js";

describeApg("Toolbar", toolbar, {
  ui: (
    <Toolbar aria-label="Text formatting">
      <Button>Cut</Button>
      <Button>Copy</Button>
      <Button>Paste</Button>
    </Toolbar>
  ),
  subject: {
    toolbar: page.getByRole("toolbar", { name: "Text formatting" }),
    controls: ["Cut", "Copy", "Paste"].map((name) => page.getByRole("button", { name })),
  },
});
