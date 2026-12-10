import { act } from "react";
import { page } from "vitest/browser";
import { describe, expect, it } from "vitest";
import { render } from "../../test/render.js";
import { DateField, DatePicker, DatePickerTrigger, Label } from "../index.js";

describe("date picker external form", () => {
  it("blocks an external form on an out-of-bounds date and focuses the date field", async () => {
    const { container, unmount } = render(
      <>
        <form id="booking-form">
          <button type="submit">Continue</button>
        </form>
        <DatePicker name="booking" form="booking-form" defaultValue="2026-09-05">
          <Label>Booking date</Label>
          <DateField min="2026-09-10" />
          <DatePickerTrigger />
        </DatePicker>
      </>,
    );
    const form = container.querySelector("form")!;
    form.addEventListener("submit", (event) => event.preventDefault());
    const input = container.querySelector<HTMLInputElement>('[data-comp0="date-field"]')!;

    expect(form.checkValidity()).toBe(false);
    await act(async () => page.getByRole("button", { name: "Continue" }).click());
    expect(document.activeElement).toBe(input);

    await act(async () => page.elementLocator(input).fill("2026-09-10"));
    expect(form.checkValidity()).toBe(true);
    expect([...new FormData(form)]).toEqual([["booking", "2026-09-10"]]);
    unmount();
  });
});
