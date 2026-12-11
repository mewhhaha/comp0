import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { checkbox, checkboxGroup, mixedCheckbox } from "../../test/apg/patterns/checkbox.js";
import { Checkbox, CheckboxGroup, Legend } from "../index.js";

function PartlyChecked() {
  const [state, setState] = useState<"some" | "all" | "none">("some");
  return (
    <Checkbox
      checked={state === "all"}
      indeterminate={state === "some"}
      onChange={(checked) => setState(checked ? "all" : "none")}
    >
      All condiments
    </Checkbox>
  );
}

describeApg("Checkbox", checkbox, {
  ui: <Checkbox>Subscribe</Checkbox>,
  subject: { checkbox: page.getByRole("checkbox", { name: "Subscribe" }) },
});

describeApg("CheckboxGroup", checkboxGroup, {
  ui: (
    <CheckboxGroup>
      <Legend>Condiments</Legend>
      <Checkbox value="lettuce">Lettuce</Checkbox>
      <Checkbox value="tomato">Tomato</Checkbox>
    </CheckboxGroup>
  ),
  subject: { group: page.getByRole("group", { name: "Condiments" }) },
});

describeApg("Checkbox with a mixed state", mixedCheckbox, {
  ui: <PartlyChecked />,
  subject: { checkbox: page.getByRole("checkbox", { name: "All condiments" }) },
});
