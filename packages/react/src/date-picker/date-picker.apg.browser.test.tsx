import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import {
  Calendar,
  CalendarGrid,
  CalendarHeader,
  DatePicker,
  DatePickerPopover,
  DatePickerTrigger,
} from "../index.js";

describeApg("DatePicker", disclosure, {
  ui: (
    <DatePicker>
      <DatePickerTrigger />
      <DatePickerPopover>
        <Calendar>
          <CalendarHeader />
          <CalendarGrid />
        </Calendar>
      </DatePickerPopover>
    </DatePicker>
  ),
  subject: {
    button: page.getByRole("button", { name: "Choose date" }),
    content: page.getByRole("dialog", { name: "Calendar" }),
  },
});
