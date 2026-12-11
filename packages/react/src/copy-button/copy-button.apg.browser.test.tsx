import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { CopyButton } from "../index.js";

describeApg("CopyButton", button, {
  ui: <CopyButton value="npm install comp0">Copy</CopyButton>,
  subject: { button: page.getByRole("button", { name: "Copy" }) },
});
