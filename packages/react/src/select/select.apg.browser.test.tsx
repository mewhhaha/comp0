import { page } from "vitest/browser";
import { describeApg, press, tabTo } from "../../test/apg/harness.js";
import { popupListbox } from "../../test/apg/patterns/listbox.js";
import {
  Label,
  Select,
  SelectOption,
  SelectPopover,
  SelectTrigger,
  SelectValue,
} from "../index.js";

const trigger = page.getByRole("button", { name: /^Fruit/ });

describeApg("Select", popupListbox, {
  ui: (
    <Select defaultValue="banana">
      <Label>Fruit</Label>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectPopover>
        <SelectOption value="apple">Apple</SelectOption>
        <SelectOption value="banana">Banana</SelectOption>
        <SelectOption value="cherry">Cherry</SelectOption>
      </SelectPopover>
    </Select>
  ),
  subject: {
    listbox: page.getByRole("listbox", { name: "Fruit" }),
    options: ["Apple", "Banana", "Cherry"].map((name) => page.getByRole("option", { name })),
    async open() {
      await tabTo(trigger);
      await press("{Enter}");
    },
  },
});
