import { component } from "../define.js";
import { periodPickerParts, periodPickerHooks } from "../period-picker.js";

const snippet =
  '<WeekPicker name="week" defaultValue="2026-W28">\n  <Label>Delivery week</Label>\n  <WeekPickerTrigger />\n  <WeekPickerPopover placement="bottom" offset={6}>\n    <WeekPickerPrevious />\n    <WeekPickerHeader />\n    <WeekPickerNext />\n    <WeekPickerGrid />\n  </WeekPickerPopover>\n</WeekPicker>;';

export default component({
  slug: "week-picker",
  title: "Week Picker",
  group: "pickers",
  summary: "Choose a Monday–Sunday week by its ISO number and dates.",
  analogy: "A delivery planner with one selectable row for each week.",
  whenToUse:
    "Use it to schedule a delivery or assign a weekly shift. Date Range Picker supports arbitrary start and end dates.",
  steps: {
    main: "Start with WeekPicker and a Label. Set defaultValue to 2026-W28, or pass value and onChange to control the selection.",
    supporting:
      "Place WeekPickerTrigger beside WeekPickerPopover. Inside the popover, add the previous and next buttons, a header and WeekPickerGrid.",
    behavior:
      "Every week appears once, under the month containing its Thursday. For example, 2020-W53 covers December 28, 2020 through January 3, 2021.",
    code: snippet,
  },
  imports: [
    "WeekPicker",
    "Label",
    "WeekPickerTrigger",
    "WeekPickerPopover",
    "WeekPickerPrevious",
    "WeekPickerHeader",
    "WeekPickerNext",
    "WeekPickerGrid",
  ],
  snippet,
  parts: periodPickerParts(
    "WeekPicker",
    "YYYY-Www",
    "month",
    "One selectable row per ISO week with the week number and date range.",
  ),
  keyboard: [
    {
      keys: ["Enter", "Space"],
      action: "Open the picker from its trigger or choose the focused week.",
    },
    {
      keys: ["Tab"],
      action: "Move between navigation controls and the single tab stop in the grid.",
    },
    {
      keys: ["ArrowUp", "ArrowDown"],
      action: "Move one week, including across month and ISO year boundaries.",
    },
    { keys: ["Home", "End"], action: "Focus the first or last available week on the page." },
    { keys: ["PageUp", "PageDown"], action: "Move backward or forward by one month." },
    {
      keys: ["Escape"],
      action: "Close without changing the selection and return focus to the trigger.",
    },
  ],
  stateHooks: periodPickerHooks("WeekPicker"),
  form: "Put name on WeekPicker to submit one YYYY-Www value such as 2026-W28. An optional empty field submits an empty string. A required field returns focus to the trigger when empty. Reset restores defaultValue for an uncontrolled picker.",
  accessibility: [
    "Opening focuses the selected week, or the current week within the allowed limits. Choosing a value returns focus to the trigger.",
    "The ISO week-year can differ from the calendar year. Show both endpoints so people can choose by date without knowing week numbers.",
    "Keep the live header and visible focus outline. Translate the default English control names for localized interfaces.",
  ],
  moreExamples: [
    {
      id: "roster",
      title: "On-call rotation",
      description:
        "Move from week 53 to week 1 to see the handover across New Year. The ISO week identifies the team even when its dates span two calendar years.",
    },
  ],
  related: ["date-picker", "month-picker", "year-picker", "date-range-picker"],
});
