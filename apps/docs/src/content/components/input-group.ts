import { component, p } from "../define.js";

export default component({
  slug: "input-group",
  title: "Input Group",
  group: "fields",
  summary: "Place a unit, icon, or action beside an input inside one shared border.",
  analogy: "A price tag keeps the currency next to the amount as you type.",
  whenToUse: "Use it when part of a field stays fixed while the user edits the value.",
  steps: {
    main: "Wrap one Input or TextArea in InputGroup. Keep the Label outside the group.",
    supporting:
      "Place InputAdornment before or after the control in reading order. Clicking a passive adornment focuses the control.",
    behavior:
      "Use a named Button for an action. If clearing removes the button, return focus to the input.",
    code: '<TextField>\n  <Label>Weight in kilograms</Label>\n  <InputGroup>\n    <Input name="weight" inputMode="decimal" />\n    <InputAdornment aria-hidden="true">kg</InputAdornment>\n  </InputGroup>\n</TextField>;',
  },
  imports: ["Input", "InputAdornment", "InputGroup", "Label", "TextField"],
  snippet:
    '<TextField><Label>Amount in US dollars</Label><InputGroup><InputAdornment aria-hidden="true">$</InputAdornment><Input name="amount" inputMode="decimal" /></InputGroup></TextField>',
  parts: [
    p(
      "InputGroup",
      "root",
      "A div around one control and its adornments. Style the shared border with :focus-within.",
    ),
    p(
      "InputAdornment",
      "value",
      "An optional span for a prefix, suffix, or icon. Its position follows the order of the children.",
      true,
      true,
    ),
    p("Input", "input", "The editable control. A TextArea also works here."),
  ],
  keyboard: [
    {
      keys: ["Tab"],
      action:
        "Moves through the input and any buttons in document order. Static adornments add no tab stops.",
    },
    { keys: ["Enter", "Space"], action: "Activates the focused button." },
  ],
  stateHooks: [
    {
      attribute: ":focus-within",
      on: "InputGroup",
      meaning: "The control or an action inside the group has focus.",
    },
    {
      attribute: "[data-disabled]",
      on: "InputGroup",
      meaning: "The surrounding field is disabled.",
    },
    { attribute: "[data-invalid]", on: "InputGroup", meaning: "The surrounding field is invalid." },
    {
      attribute: "[data-required]",
      on: "InputGroup",
      meaning: "The surrounding field is required.",
    },
  ],
  form: 'Only the control submits its name and value. Prefixes and suffixes stay out of the value. Use type="button" for native buttons that should leave the form open.',
  accessibility: [
    "Include meaningful units in the label or description. Hide decorative icons and repeated units with aria-hidden.",
    "Give icon buttons accessible names and a visible focus indicator. Disable those actions separately when the field is disabled.",
  ],
  related: ["text-field", "text-area", "search-field", "password-field"],
});
