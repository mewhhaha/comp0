import { component, p, prop } from "../define.js";

export default component({
  slug: "filter-builder",
  title: "Filter Builder",
  group: "fields",
  summary: "Conditions such as “status is open”, joined by and or or in groups that nest.",
  analogy: "Like giving a librarian a list of rules instead of a title.",
  whenToUse:
    "Add it to a table or search where people combine conditions themselves. For one or two fixed filters use Select or ToggleButton.",
  steps: {
    main: "Describe what people can filter by in fields, each with its operators.",
    supporting:
      "Write one component that renders a FilterBuilderGroup and calls itself for the groups inside.",
    behavior:
      "Keep the filter in state and test each row with matchesFilter, or send the filter to your server.",
    code: 'const shown = tasks.filter((task) =>\n  matchesFilter(filter, ({ field, operator, value }) =>\n    operator === "is" ? task[field] === value : task[field] !== value,\n  ),\n);',
  },
  imports: [
    "FilterBuilder",
    "FilterBuilderAddCondition",
    "FilterBuilderAddGroup",
    "FilterBuilderCondition",
    "FilterBuilderField",
    "FilterBuilderGroup",
    "FilterBuilderItems",
    "FilterBuilderMatch",
    "FilterBuilderOperator",
    "FilterBuilderRemove",
    "FilterBuilderValue",
    "isFilterGroup",
    "matchesFilter",
  ],
  snippet:
    '<FilterBuilder fields={fields}><FilterBuilderGroup aria-label="Show tasks where"><FilterBuilderMatch /><FilterBuilderItems>{(item) => <FilterBuilderCondition value={item.id}><FilterBuilderField /><FilterBuilderOperator /><FilterBuilderValue /><FilterBuilderRemove>Remove</FilterBuilderRemove></FilterBuilderCondition>}</FilterBuilderItems><FilterBuilderAddCondition>Add condition</FilterBuilderAddCondition></FilterBuilderGroup></FilterBuilder>',
  parts: [
    p("FilterBuilder", "root", "Owns the filter as plain data.", false, false, [
      prop(
        "value / defaultValue",
        "FilterGroup",
        "The filter: a group with an id, a match of all or any, and its items.",
      ),
      prop("onChange", "(value: FilterGroup) => void", "Receives the whole filter after an edit."),
      prop(
        "fields",
        "readonly FilterField[]",
        "What people can filter by: a value, a label, operators, and either options or an input type.",
      ),
      prop("disabled", "boolean", "Disables every control."),
      prop("as", "ElementType", "Renders a wrapper element; there is no DOM without it."),
    ]),
    p("FilterBuilderGroup", "root", "One group of conditions.", true, false, [
      prop("value", "string", "Id of a nested group. Leave it out for the outermost one."),
      prop("aria-label", "string", 'Defaults to the English "Filter", then "Group 1" and so on.'),
    ]),
    p("FilterBuilderMatch", "input", "Select for all or any.", true, false, [
      prop("children", "ReactNode", 'Options with the values "all" and "any", to translate them.'),
    ]),
    p("FilterBuilderItems", "region", "Maps the group's items; renders no element.", false, false, [
      prop(
        "children",
        "(item: FilterItem, index: number, group: FilterGroup) => ReactNode",
        "Renders a condition, or your group component again for a nested group.",
      ),
    ]),
    p("FilterBuilderCondition", "region", "One condition.", true, false, [
      prop("value", "string", "The condition's id."),
      prop("aria-label", "string", 'Defaults to the English "Condition 1" and so on.'),
    ]),
    p("FilterBuilderField", "input", "Select for what to look at."),
    p("FilterBuilderOperator", "input", "Select for how to compare."),
    p(
      "FilterBuilderValue",
      "input",
      "Select or input for the value; renders nothing when the operator takes none.",
      true,
      true,
      [
        prop(
          "children",
          "(state: FilterValueState) => ReactNode",
          "Renders your own control, such as a Combobox, from the value and its onChange.",
        ),
      ],
    ),
    p("FilterBuilderRemove", "trigger", "Removes its condition, or its group.", true, true),
    p("FilterBuilderAddCondition", "trigger", "Adds a condition to the group."),
    p("FilterBuilderAddGroup", "trigger", "Adds a nested group.", true, true),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves through the controls, condition by condition." },
    { keys: ["Enter"], action: "Presses the focused button." },
    { keys: ["Space"], action: "Opens the focused select, or presses the focused button." },
  ],
  stateHooks: [
    { attribute: "[data-match]", on: "FilterBuilderGroup", meaning: "all or any." },
    {
      attribute: "[data-nested]",
      on: "FilterBuilderGroup",
      meaning: "The group is inside another.",
    },
  ],
  form: "FilterBuilder creates no form values. Put JSON.stringify(filter) in a hidden input to submit it.",
  accessibility: [
    "Name the outermost group after its purpose, such as Show tasks where.",
    "The controls are called Field, Operator and Value, and the group around them says which condition they belong to. Translate them with aria-label.",
    "Adding a condition moves focus to its field. Removing one moves focus to the next one, then to the add button.",
    "A nested group leaves with its last condition, so nobody has to clean up empty groups.",
    "Say how many results are left in a Status, so the effect of an edit is heard.",
  ],
  related: ["table", "search-field", "select", "tag-picker"],
});
