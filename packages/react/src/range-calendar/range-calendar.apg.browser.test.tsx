import { page } from "vitest/browser";
import { deliberate, describeApg } from "../../test/apg/harness.js";
import { grid } from "../../test/apg/patterns/grid.js";
import { CalendarHeader, RangeCalendar, RangeCalendarGrid } from "../index.js";

function day(date: string) {
  const name = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(
    new Date(date),
  );
  return page.getByRole("button", { name });
}

describeApg("RangeCalendar", grid, {
  ui: (
    <RangeCalendar as="div" locale="en-US" defaultValue={["2026-07-08", "2026-07-12"]}>
      <CalendarHeader />
      <RangeCalendarGrid />
    </RangeCalendar>
  ),
  subject: {
    grid: page.getByRole("grid"),
    cells: [
      [
        "2026-07-12",
        "2026-07-13",
        "2026-07-14",
        "2026-07-15",
        "2026-07-16",
        "2026-07-17",
        "2026-07-18",
      ],
      [
        "2026-07-19",
        "2026-07-20",
        "2026-07-21",
        "2026-07-22",
        "2026-07-23",
        "2026-07-24",
        "2026-07-25",
      ],
    ].map((week) => week.map(day)),
  },
  exceptions: {
    "Control+Home and Control+End move to the first and last cell": deliberate(
      "a date grid follows the APG date picker example, which has no such keys",
    ),
  },
});
