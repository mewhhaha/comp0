import { page } from "vitest/browser";
import { describeApg, gap } from "../../test/apg/harness.js";
import { radio } from "../../test/apg/patterns/radio.js";
import { ColorSwatchPicker, ColorSwatchPickerItem, Legend } from "../index.js";

describeApg("ColorSwatchPicker", radio, {
  ui: (
    <ColorSwatchPicker>
      <Legend>Accent color</Legend>
      <ColorSwatchPickerItem color="#dc2626" aria-label="Red" />
      <ColorSwatchPickerItem color="#16a34a" aria-label="Green" />
      <ColorSwatchPickerItem color="#2563eb" aria-label="Blue" />
    </ColorSwatchPicker>
  ),
  subject: {
    group: page.getByRole("radiogroup", { name: "Accent color" }),
    radios: ["Red", "Green", "Blue"].map((name) => page.getByRole("radio", { name })),
  },
  exceptions: {
    "the group is a named radiogroup": gap(
      "its fieldset has the group role unless the app sets radiogroup",
    ),
  },
});
