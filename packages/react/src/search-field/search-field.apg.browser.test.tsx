import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Label, SearchField, SearchFieldClear, SearchFieldInput } from "../index.js";

describeApg("SearchFieldClear", button, {
  ui: (
    <SearchField as="div" defaultValue="comp0">
      <Label>Search</Label>
      <SearchFieldInput />
      <SearchFieldClear aria-label="Clear search" />
    </SearchField>
  ),
  subject: { button: page.getByRole("button", { name: "Clear search" }) },
});
