import { page } from "vitest/browser";
import { deliberate, describeApg } from "../../test/apg/harness.js";
import { spinbutton } from "../../test/apg/patterns/spinbutton.js";
import { NumberField, NumberFieldInput } from "../index.js";

describeApg("NumberField", spinbutton, {
  ui: (
    <NumberField defaultValue={5} min={0} max={10}>
      <NumberFieldInput aria-label="Guests" />
    </NumberField>
  ),
  subject: { spinbutton: page.getByRole("spinbutton", { name: "Guests" }), min: 0, max: 10 },
  exceptions: {
    "optional: Page Up and Page Down move by more than an arrow": deliberate(
      "APG optional; not implemented",
    ),
  },
});
