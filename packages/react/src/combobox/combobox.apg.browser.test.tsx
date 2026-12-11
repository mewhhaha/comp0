import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { combobox } from "../../test/apg/patterns/combobox.js";
import { Combobox, ComboboxInput, ComboboxOption, ComboboxPopover } from "../index.js";

describeApg("Combobox", combobox, {
  ui: (
    <Combobox>
      <ComboboxInput aria-label="Fruit" />
      <ComboboxPopover>
        <ComboboxOption value="apple">Apple</ComboboxOption>
        <ComboboxOption value="banana">Banana</ComboboxOption>
        <ComboboxOption value="cherry">Cherry</ComboboxOption>
      </ComboboxPopover>
    </Combobox>
  ),
  subject: {
    input: page.getByRole("combobox", { name: "Fruit" }),
    popup: page.getByRole("listbox"),
    options: ["Apple", "Banana", "Cherry"].map((name) => page.getByRole("option", { name })),
    text: "ba",
  },
});
