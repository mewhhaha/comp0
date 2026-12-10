import { act, Fragment } from "react";
import { page } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { checkValidity, render } from "../../test/render.js";
import {
  DateRangePicker,
  DateRangePickerEndField,
  DateRangePickerStartField,
  DateRangePickerTrigger,
  Label,
} from "../index.js";

describe("date range order validation", () => {
  it("blocks submission of a reversed range and lets the user correct the end date", async () => {
    const submitted = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { container, unmount } = render(
      <form onSubmit={submitted}>
        <DateRangePicker name="trip" required defaultValue={["2026-09-10", "2026-09-12"]}>
          <Label>Trip dates</Label>
          <DateRangePickerStartField />
          <DateRangePickerEndField />
          <DateRangePickerTrigger />
        </DateRangePicker>
        <button type="submit">Continue</button>
      </form>,
    );
    const form = container.querySelector("form")!;
    const [start, end] = [
      ...container.querySelectorAll<HTMLInputElement>('[data-comp0="date-field"]'),
    ];
    const submit = page.getByRole("button", { name: "Continue" });

    await act(async () => page.elementLocator(end!).fill("2026-09-08"));
    act(() => start!.focus());
    expect(checkValidity(form)).toBe(false);
    expect(document.activeElement).toBe(start);
    act(() => expect(form.reportValidity()).toBe(false));
    expect(document.activeElement).toBe(end);

    await act(async () => submit.click());
    expect(submitted).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(end);
    expect(end?.getAttribute("aria-invalid")).toBe("true");
    expect(start?.value).toBe("2026-09-10");
    expect(end?.value).toBe("2026-09-08");

    await act(async () => page.elementLocator(end!).fill("2026-09-10"));
    await act(async () => submit.click());
    expect(submitted).toHaveBeenCalledTimes(1);
    expect(end?.hasAttribute("aria-invalid")).toBe(false);
    expect([...new FormData(form)]).toEqual([
      ["trip-start", "2026-09-10"],
      ["trip-end", "2026-09-10"],
    ]);
    unmount();
  });

  it("focuses the trigger when a reversed range has no visible end field", async () => {
    const submitted = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { unmount } = render(
      <form onSubmit={submitted}>
        <DateRangePicker name="trip" value={["2026-09-10", "2026-09-08"]}>
          <Label>Trip dates</Label>
          <DateRangePickerTrigger />
        </DateRangePicker>
        <button type="submit">Continue</button>
      </form>,
    );

    await act(async () => page.getByRole("button", { name: "Continue" }).click());
    expect(submitted).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(
      page.getByRole("button", { name: "Choose dates" }).element(),
    );
    unmount();
  });

  it("focuses the trigger when the end field is disabled and the range is reversed", async () => {
    const submitted = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { unmount } = render(
      <form onSubmit={submitted}>
        <DateRangePicker name="trip" value={["2026-09-10", "2026-09-08"]}>
          <Label>Trip dates</Label>
          <DateRangePickerStartField />
          <DateRangePickerEndField disabled />
          <DateRangePickerTrigger />
        </DateRangePicker>
        <button type="submit">Continue</button>
      </form>,
    );

    await act(async () => page.getByRole("button", { name: "Continue" }).click());
    expect(submitted).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(
      page.getByRole("button", { name: "Choose dates" }).element(),
    );
    unmount();
  });

  it("keeps the step base of a consumer min on the end field", async () => {
    const { container, unmount } = render(
      <DateRangePicker defaultValue={["2026-09-10", "2026-09-15"]}>
        <DateRangePickerStartField />
        <DateRangePickerEndField min="2026-09-01" step={7} />
      </DateRangePicker>,
    );
    const end = container.querySelectorAll<HTMLInputElement>('[data-comp0="date-field"]')[1]!;

    expect(end.validity.stepMismatch).toBe(false);
    expect(end.validity.valid).toBe(true);
    unmount();
  });

  it("keeps reporting a reversed range on a replaced end input", async () => {
    const ui = (key: string) => (
      <form>
        <DateRangePicker defaultValue={["2026-09-10", "2026-09-08"]}>
          <DateRangePickerStartField />
          <DateRangePickerEndField as={Fragment}>
            <input key={key} />
          </DateRangePickerEndField>
        </DateRangePicker>
      </form>
    );
    const { container, rerender, unmount } = render(ui("first"));
    rerender(ui("second"));
    const end = container.querySelectorAll<HTMLInputElement>('[data-comp0="date-field"]')[1]!;

    expect(end.validity.customError).toBe(true);
    unmount();
  });
});
