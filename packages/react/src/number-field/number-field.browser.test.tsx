import { act } from "react";
import { page, userEvent } from "vitest/browser";
import { describe, expect, it, vi } from "vitest";
import { render } from "../../test/render.js";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldIncrement,
  NumberFieldInput,
} from "../index.js";

describe("number field browser interactions", () => {
  it("steps natively without adding redundant tab stops or submitting the form", async () => {
    const submitted = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { unmount } = render(
      <form onSubmit={submitted}>
        <NumberField defaultValue={1} min={1} max={3}>
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Tickets" />
          <NumberFieldIncrement />
        </NumberField>
        <button type="submit">Continue</button>
      </form>,
    );
    const input = page.getByRole("spinbutton", { name: "Tickets" }).element() as HTMLInputElement;
    const decrement = page
      .getByRole("button", { name: "Decrease value" })
      .element() as HTMLButtonElement;
    const increment = page.getByRole("button", { name: "Increase value" });
    const submit = page.getByRole("button", { name: "Continue" }).element();

    await act(async () => userEvent.tab());
    expect(document.activeElement).toBe(input);
    await act(async () => userEvent.tab());
    expect(document.activeElement).toBe(submit);

    await act(async () => increment.click());
    expect(input.valueAsNumber).toBe(2);
    await expect.element(page.getByRole("status")).toHaveTextContent("2");
    expect(decrement.disabled).toBe(false);
    expect(submitted).not.toHaveBeenCalled();
    unmount();
  });

  it("keeps End on a step the range allows", async () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <NumberField defaultValue={3} min={0} max={10} step={3} onChange={onChange}>
        <NumberFieldInput aria-label="Dozens" />
      </NumberField>,
    );
    const input = page.getByRole("spinbutton", { name: "Dozens" });

    await userEvent.tab();
    await userEvent.keyboard("{End}");
    await expect.element(input).toHaveValue(9);
    await userEvent.keyboard("{Home}");
    await expect.element(input).toHaveValue(0);
    expect(onChange.mock.calls).toEqual([[9], [0]]);
    unmount();
  });

  it("leaves Home and End to the caret when there is no range, or the input is read-only", async () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <>
        <NumberField defaultValue={5} onChange={onChange}>
          <NumberFieldInput aria-label="Unlimited" />
        </NumberField>
        <NumberField defaultValue={5} min={0} max={10} onChange={onChange}>
          <NumberFieldInput aria-label="Locked" readOnly />
        </NumberField>
      </>,
    );

    for (const name of ["Unlimited", "Locked"]) {
      await userEvent.tab();
      await expect.element(page.getByRole("spinbutton", { name })).toHaveFocus();
      await userEvent.keyboard("{Home}{End}");
    }
    expect(onChange).not.toHaveBeenCalled();
    unmount();
  });

  it("does not step a read-only input when either button is activated", async () => {
    const onChange = vi.fn();
    const { unmount } = render(
      <NumberField defaultValue={5} step={0.25} onChange={onChange}>
        <NumberFieldInput aria-label="Quantity" readOnly />
        <NumberFieldIncrement />
        <NumberFieldDecrement />
      </NumberField>,
    );
    const input = page.getByRole("spinbutton", { name: "Quantity" }).element() as HTMLInputElement;

    await act(async () => page.getByRole("button", { name: "Increase value" }).click());
    expect(input.valueAsNumber).toBe(5);
    await act(async () => page.getByRole("button", { name: "Decrease value" }).click());
    expect(input.valueAsNumber).toBe(5);
    expect(onChange).not.toHaveBeenCalled();
    unmount();
  });
});
