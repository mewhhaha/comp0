import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { render } from "../../test/render.js";
import { Combobox, ComboboxInput, ComboboxOption, ComboboxPopover } from "../index.js";

it("clears an active reference when results disappear or become disabled without typing", async () => {
  const commit = vi.fn();
  function Results({ state }: { state: "enabled" | "disabled" | "removed" }) {
    return (
      <Combobox onChange={commit}>
        <ComboboxInput aria-label="Airport" />
        <ComboboxPopover>
          {state !== "removed" && (
            <ComboboxOption value="sfo" id="sfo-result" disabled={state === "disabled"}>
              San Francisco
            </ComboboxOption>
          )}
          <ComboboxOption value="oak" id="oak-result">
            Oakland
          </ComboboxOption>
        </ComboboxPopover>
      </Combobox>
    );
  }
  const { rerender, unmount } = render(<Results state="enabled" />);
  const input = page.getByRole("combobox", { name: "Airport" });
  await input.click();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "sfo-result");
  rerender(<Results state="removed" />);
  await expect.element(input).not.toHaveAttribute("aria-activedescendant");
  await expect.element(input).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(commit).not.toHaveBeenCalled();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "oak-result");
  await userEvent.keyboard("{Escape}");
  rerender(<Results state="enabled" />);
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "sfo-result");
  rerender(<Results state="disabled" />);
  await expect.element(input).not.toHaveAttribute("aria-activedescendant");
  await expect.element(input).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(commit).not.toHaveBeenCalled();
  unmount();
});
