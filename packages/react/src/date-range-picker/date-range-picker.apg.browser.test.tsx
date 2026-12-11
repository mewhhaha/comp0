import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import {
  CalendarHeader,
  DateRangePicker,
  DateRangePickerPopover,
  DateRangePickerTrigger,
  RangeCalendar,
  RangeCalendarGrid,
} from "../index.js";

describeApg("DateRangePicker", disclosure, {
  ui: (
    <DateRangePicker>
      <DateRangePickerTrigger />
      <DateRangePickerPopover>
        <RangeCalendar>
          <CalendarHeader />
          <RangeCalendarGrid />
        </RangeCalendar>
      </DateRangePickerPopover>
    </DateRangePicker>
  ),
  subject: {
    button: page.getByRole("button", { name: "Choose dates" }),
    content: page.getByRole("dialog", { name: "Calendar" }),
  },
});
