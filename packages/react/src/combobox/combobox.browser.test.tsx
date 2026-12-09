import { expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { expectNoAxeViolations } from "../../test/axe.js";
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
  const list = page.getByRole("listbox");
  const highlighted = list.getByRole("option", { name: "San Francisco" });
  await input.click();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "sfo-result");
  rerender(<Results state="removed" />);
  await expect.element(list).toBeVisible();
  await expect.element(highlighted).not.toBeInTheDocument();
  await expect.element(input).not.toHaveAttribute("aria-activedescendant");
  await expect.element(input).toHaveFocus();
  await expectNoAxeViolations(document.body, "open Combobox after highlighted option removal");
  await userEvent.keyboard("{Enter}");
  expect(commit).not.toHaveBeenCalled();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "oak-result");
  await userEvent.keyboard("{Escape}");
  rerender(<Results state="enabled" />);
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(input).toHaveAttribute("aria-activedescendant", "sfo-result");
  rerender(<Results state="disabled" />);
  await expect.element(list).toBeVisible();
  await expect.element(highlighted).toHaveAttribute("aria-disabled", "true");
  await expect.element(input).not.toHaveAttribute("aria-activedescendant");
  await expect.element(input).toHaveFocus();
  await expectNoAxeViolations(document.body, "open Combobox after highlighted option is disabled");
  await userEvent.keyboard("{Enter}");
  expect(commit).not.toHaveBeenCalled();
  unmount();
});
