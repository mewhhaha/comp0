import { page } from "vitest/browser";
import { describeApg, gap } from "../../test/apg/harness.js";
import { radio } from "../../test/apg/patterns/radio.js";
import { Legend, Radio, RadioGroup } from "../index.js";

describeApg("RadioGroup", radio, {
  ui: (
    <RadioGroup>
      <Legend>Shipping</Legend>
      <Radio value="standard">Standard</Radio>
      <Radio value="express">Express</Radio>
      <Radio value="overnight">Overnight</Radio>
    </RadioGroup>
  ),
  subject: {
    group: page.getByRole("radiogroup", { name: "Shipping" }),
    radios: ["Standard", "Express", "Overnight"].map((name) => page.getByRole("radio", { name })),
  },
  exceptions: {
    "the group is a named radiogroup": gap(
      "its fieldset has the group role unless the app sets radiogroup",
    ),
  },
});
