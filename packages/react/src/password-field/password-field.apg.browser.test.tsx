import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Label, PasswordField, PasswordFieldInput, PasswordFieldToggle } from "../index.js";

describeApg("PasswordFieldToggle", button, {
  ui: (
    <PasswordField as="div">
      <Label>Password</Label>
      <PasswordFieldInput />
      <PasswordFieldToggle />
    </PasswordField>
  ),
  subject: { button: page.getByRole("button", { name: "Show password" }) },
});
