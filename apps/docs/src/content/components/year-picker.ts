import { component } from "../define.js";
import { periodPickerParts, periodPickerHooks } from "../period-picker.js";

const snippet =
  '<YearPicker name="year" defaultValue="2026">\n  <Label>Graduation year</Label>\n  <YearPickerTrigger />\n  <YearPickerPopover placement="bottom" offset={6}>\n    <YearPickerPrevious />\n    <YearPickerHeader />\n    <YearPickerNext />\n    <YearPickerGrid />\n  </YearPickerPopover>\n</YearPicker>;';

export default component({
  slug: "year-picker",
  title: "Year Picker",
  group: "pickers",
  summary: "Select one calendar year from a twelve-year grid.",
  analogy: "A yearbook shelf with twelve labeled volumes at a time.",
  whenToUse: "Use it for a graduation year, construction year or annual report.",
  steps: {
    main: "Start with YearPicker and a Label. Set defaultValue to 2026, or pass value and onChange to control the selection.",
    supporting:
      "Place YearPickerTrigger beside YearPickerPopover. Inside the popover, add the previous and next buttons, a header and YearPickerGrid.",
    behavior:
      "Each page contains twelve years. The header announces the range, and the navigation buttons move by a whole page.",
    code: snippet,
  },
  imports: [
    "YearPicker",
    "Label",
    "YearPickerTrigger",
    "YearPickerPopover",
    "YearPickerPrevious",
    "YearPickerHeader",
    "YearPickerNext",
    "YearPickerGrid",
  ],
  snippet,
  parts: periodPickerParts(
    "YearPicker",
    "YYYY",
    "group of years",
    "A three-column grid of up to twelve years.",
  ),
  keyboard: [
    {
      keys: ["Enter", "Space"],
      action: "Open the picker from its trigger or choose the focused year.",
    },
    {
      keys: ["Tab"],
      action: "Move between navigation controls and the single tab stop in the grid.",
    },
    {
      keys: ["ArrowLeft", "ArrowRight"],
      action: "Move one cell in the writing direction or its reverse.",
    },
    { keys: ["ArrowUp", "ArrowDown"], action: "Move one row within the grid." },
    { keys: ["Home", "End"], action: "Focus the first or last available choice in the row." },
    { keys: ["Ctrl", "Home"], action: "Focus the first available choice on the page." },
    { keys: ["Ctrl", "End"], action: "Focus the last available choice on the page." },
    { keys: ["PageUp", "PageDown"], action: "Move backward or forward by twelve years." },
    {
      keys: ["Escape"],
      action: "Close without changing the selection and return focus to the trigger.",
    },
  ],
  stateHooks: periodPickerHooks("YearPicker"),
  form: "Put name on YearPicker to submit one YYYY value such as 2026. An optional empty field submits an empty string. A required field returns focus to the trigger when empty. Reset restores defaultValue for an uncontrolled picker.",
  accessibility: [
    "Opening focuses the selected year, or the current year within the allowed limits. Choosing a value returns focus to the trigger.",
    "Use four-digit years in the trigger and the grid. Mark the current year independently of the selected year.",
    "Keep the live header and visible focus outline. Translate the default English control names for localized interfaces.",
  ],
  moreExamples: [
    {
      id: "archive",
      title: "Annual reports",
      description:
        "Try opening a report without a year. After choosing a year, submit the form to read its totals, then reset it to clear both the choice and report.",
    },
  ],
  related: ["date-picker", "month-picker", "week-picker"],
});
