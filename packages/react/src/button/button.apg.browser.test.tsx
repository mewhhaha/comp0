import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Button } from "../index.js";

describeApg("Button", button, {
  ui: <Button>Save</Button>,
  subject: { button: page.getByRole("button", { name: "Save" }) },
});

describeApg("Button as a div", button, {
  ui: <Button as="div">Save</Button>,
  subject: { button: page.getByRole("button", { name: "Save" }) },
});
