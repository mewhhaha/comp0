import { act } from "react";
import { page } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { render } from "../../test/render.js";
import {
  Calendar,
  CalendarGrid,
  CalendarHeader,
  DateField,
  DatePicker,
  DatePickerPopover,
  DatePickerTrigger,
  DateRangePicker,
  DateRangePickerEndField,
  DateRangePickerPopover,
  DateRangePickerStartField,
  DateRangePickerTrigger,
  Label,
  RangeCalendar,
  RangeCalendarGrid,
} from "../index.js";

describe("date picker calendar listeners", () => {
  it("keeps the date field and form in sync with a calendar change listener", async () => {
    const onChange = vi.fn();
    const { container, unmount } = render(
      <form>
        <DatePicker name="trip" defaultValue="2024-02-15">
          <Label>Trip date</Label>
          <DateField />
          <DatePickerTrigger />
          <DatePickerPopover>
            <Calendar locale="en-GB" onChange={onChange}>
              <CalendarHeader />
              <CalendarGrid />
            </Calendar>
          </DatePickerPopover>
        </DatePicker>
      </form>,
    );
    await act(async () => page.getByRole("button", { name: "Choose date" }).click());
    await expectNoAxeViolations(document.body, "date picker with calendar listener");
    await act(async () => page.getByRole("button", { name: /19 February 2024/ }).click());

    expect(onChange).toHaveBeenCalledExactlyOnceWith("2024-02-19");
    expect(container.querySelector<HTMLInputElement>('[data-comp0="date-field"]')?.value).toBe(
      "2024-02-19",
    );
    expect(new FormData(container.querySelector("form")!).get("trip")).toBe("2024-02-19");
    unmount();
  });

  it("keeps both date fields and named values in sync with a range calendar listener", async () => {
    const onChange = vi.fn();
    const { container, unmount } = render(
      <form>
        <DateRangePicker name="trip" defaultValue={["2024-02-12", "2024-02-15"]}>
          <Label>Trip dates</Label>
          <DateRangePickerStartField />
          <DateRangePickerEndField />
          <DateRangePickerTrigger />
          <DateRangePickerPopover>
            <RangeCalendar locale="en-GB" onChange={onChange}>
              <CalendarHeader />
              <RangeCalendarGrid />
            </RangeCalendar>
          </DateRangePickerPopover>
        </DateRangePicker>
      </form>,
    );
    await act(async () => page.getByRole("button", { name: "Choose dates" }).click());
    await act(async () => page.getByRole("button", { name: /19 February 2024/ }).click());
    await expectNoAxeViolations(
      document.body,
      "range picker with calendar listener and a partial selection",
    );
    await act(async () => page.getByRole("button", { name: /21 February 2024/ }).click());

    expect(onChange.mock.calls).toEqual([[["2024-02-19", ""]], [["2024-02-19", "2024-02-21"]]]);
    const fields = [...container.querySelectorAll<HTMLInputElement>('[data-comp0="date-field"]')];
    expect(fields.map(({ value }) => value)).toEqual(["2024-02-19", "2024-02-21"]);
    expect([...new FormData(container.querySelector("form")!)]).toEqual([
      ["trip-start", "2024-02-19"],
      ["trip-end", "2024-02-21"],
    ]);
    unmount();
  });
  it("preserves explicitly controlled calendar and range calendar selection inside pickers", async () => {
    const dateChanged = vi.fn();
    const rangeChanged = vi.fn();
    const pickerChanged = vi.fn();
    const rangePickerChanged = vi.fn();
    const { container, unmount } = render(
      <>
        <DatePicker value="2024-02-15" onChange={pickerChanged}>
          <Label>Trip date</Label>
          <DateField />
          <DatePickerTrigger />
          <DatePickerPopover>
            <Calendar locale="en-GB" value="2024-02-16" onChange={dateChanged}>
              <CalendarHeader />
              <CalendarGrid />
            </Calendar>
          </DatePickerPopover>
        </DatePicker>
        <DateRangePicker value={["2024-02-12", "2024-02-15"]} onChange={rangePickerChanged}>
          <Label>Trip dates</Label>
          <DateRangePickerStartField />
          <DateRangePickerEndField />
          <DateRangePickerTrigger />
          <DateRangePickerPopover>
            <RangeCalendar
              locale="en-GB"
              value={["2024-02-13", "2024-02-16"]}
              onChange={rangeChanged}
            >
              <CalendarHeader />
              <RangeCalendarGrid />
            </RangeCalendar>
          </DateRangePickerPopover>
        </DateRangePicker>
      </>,
    );

    await act(async () => page.getByRole("button", { name: "Choose date", exact: true }).click());
    expect(document.activeElement?.getAttribute("aria-label")).toContain("16 February 2024");
    await expectNoAxeViolations(document.body, "controlled nested calendar");
    await act(async () => page.getByRole("button", { name: /19 February 2024/ }).click());
    expect(dateChanged).toHaveBeenCalledExactlyOnceWith("2024-02-19");
    expect(pickerChanged).not.toHaveBeenCalled();

    await act(async () => page.getByRole("button", { name: "Choose dates" }).click());
    expect(document.activeElement?.getAttribute("aria-label")).toContain("16 February 2024");
    await act(async () => page.getByRole("button", { name: /19 February 2024/ }).click());
    expect(rangeChanged).toHaveBeenCalledExactlyOnceWith(["2024-02-19", ""]);
    expect(rangePickerChanged).not.toHaveBeenCalled();
    await expectNoAxeViolations(document.body, "controlled nested range calendar");

    const fields = [...container.querySelectorAll<HTMLInputElement>('[data-comp0="date-field"]')];
    expect(fields.map(({ value }) => value)).toEqual(["2024-02-15", "2024-02-12", "2024-02-15"]);
    unmount();
  });
});
