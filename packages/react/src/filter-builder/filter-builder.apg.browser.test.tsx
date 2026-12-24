import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import {
  FilterBuilder,
  FilterBuilderAddCondition,
  FilterBuilderAddGroup,
  FilterBuilderGroup,
} from "../index.js";

const ui = (
  <FilterBuilder fields={[]}>
    <FilterBuilderGroup>
      <FilterBuilderAddCondition>Add condition</FilterBuilderAddCondition>
      <FilterBuilderAddGroup>Add group</FilterBuilderAddGroup>
    </FilterBuilderGroup>
  </FilterBuilder>
);

describeApg("FilterBuilderAddCondition", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Add condition" }) },
});

describeApg("FilterBuilderAddGroup", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Add group" }) },
});
