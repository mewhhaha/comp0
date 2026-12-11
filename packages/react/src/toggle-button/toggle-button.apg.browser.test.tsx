import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { toggleButton } from "../../test/apg/patterns/button.js";
import { ToggleButton, ToggleButtonGroup } from "../index.js";

const subject = { button: page.getByRole("button", { name: "Bold" }) };

describeApg("ToggleButton", toggleButton, {
  ui: <ToggleButton>Bold</ToggleButton>,
  subject,
});

describeApg("ToggleButton in a ToggleButtonGroup", toggleButton, {
  ui: (
    <ToggleButtonGroup aria-label="Formatting" type="single">
      <ToggleButton value="bold">Bold</ToggleButton>
      <ToggleButton value="italic">Italic</ToggleButton>
    </ToggleButtonGroup>
  ),
  subject,
});
