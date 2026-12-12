import { component } from "../define.js";
import { periodPickerParts, periodPickerHooks } from "../period-picker.js";

const snippet =
  '<MonthPicker name="month" defaultValue="2026-07">\n  <Label>Billing month</Label>\n  <MonthPickerTrigger />\n  <MonthPickerPopover placement="bottom" offset={6}>\n    <MonthPickerPrevious />\n    <MonthPickerHeader />\n    <MonthPickerNext />\n    <MonthPickerGrid />\n  </MonthPickerPopover>\n</MonthPicker>;';

export default component({
  slug: "month-picker",
  title: "Month Picker",
  group: "pickers",
  summary: "Select a whole month from a year of choices.",
  analogy: "A wall calendar opened to its yearly overview.",
  whenToUse: "Use it for reporting periods, billing cycles or an expiry month.",
  steps: {
    main: "Start with MonthPicker and a Label. Set defaultValue to 2026-07, or pass value and onChange to control the selection.",
    supporting:
      "Place MonthPickerTrigger beside MonthPickerPopover. Inside the popover, add the previous and next buttons, a header and MonthPickerGrid.",
    behavior:
      "Each month has its full name and year in the grid. The trigger shows the selected month and year.",
    code: snippet,
  },
  imports: [
    "MonthPicker",
    "Label",
    "MonthPickerTrigger",
    "MonthPickerPopover",
    "MonthPickerPrevious",
    "MonthPickerHeader",
    "MonthPickerNext",
    "MonthPickerGrid",
  ],
  snippet,
  parts: periodPickerParts(
    "MonthPicker",
    "YYYY-MM",
    "year",
    "A three-column grid of twelve months.",
  ),
  keyboard: [
    {
      keys: ["Enter", "Space"],
      action: "Open the picker from its trigger or choose the focused month.",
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
    { keys: ["PageUp", "PageDown"], action: "Move backward or forward by one year." },
    {
      keys: ["Escape"],
      action: "Close without changing the selection and return focus to the trigger.",
    },
  ],
  stateHooks: periodPickerHooks("MonthPicker"),
  form: "Put name on MonthPicker to submit one YYYY-MM value such as 2026-07. An optional empty field submits an empty string. A required field returns focus to the trigger when empty. Reset restores defaultValue for an uncontrolled picker.",
  accessibility: [
    "Opening focuses the selected month, or the current month within the allowed limits. Choosing a value returns focus to the trigger.",
    "Use month and year together when displaying a selected value so July in two different years stays unambiguous.",
    "Keep the live header and visible focus outline. Translate the default English control names for localized interfaces.",
  ],
  moreExamples: [
    {
      id: "usage",
      title: "Monthly usage",
      description:
        "Choose a month to compare transfer totals. The controlled picker updates the meter and announces the remaining allowance.",
    },
  ],
  related: ["date-picker", "week-picker", "year-picker"],
});
