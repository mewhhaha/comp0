import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { listbox } from "../../test/apg/patterns/listbox.js";
import { ListBox, ListBoxOption } from "../index.js";

describeApg("ListBox", listbox, {
  ui: (
    <ListBox aria-label="Fruit" defaultValue="banana">
      <ListBoxOption value="apple">Apple</ListBoxOption>
      <ListBoxOption value="banana">Banana</ListBoxOption>
      <ListBoxOption value="cherry">Cherry</ListBoxOption>
    </ListBox>
  ),
  subject: {
    listbox: page.getByRole("listbox", { name: "Fruit" }),
    options: ["Apple", "Banana", "Cherry"].map((name) => page.getByRole("option", { name })),
  },
});
