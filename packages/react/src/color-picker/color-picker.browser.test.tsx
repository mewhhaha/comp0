import { act } from "react";
import { page, userEvent } from "vitest/browser";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.js";
import { cleanupRoots, render } from "../../test/render.js";
import {
  ColorArea,
  ColorAreaThumb,
  ColorPicker,
  ColorPickerInput,
  ColorPickerPopover,
  ColorPickerTrigger,
  ColorPickerValue,
  ColorSlider,
} from "../index.js";

afterEach(cleanupRoots);

describe("color picker browser interactions", () => {
  it("includes the visible color in the default trigger name", async () => {
    const { container, unmount } = render(
      <ColorPicker defaultValue="#0d9488">
        <ColorPickerTrigger>
          <ColorPickerValue />
        </ColorPickerTrigger>
        <ColorPickerPopover>
          <ColorPickerInput />
        </ColorPickerPopover>
      </ColorPicker>,
    );
    await expect
      .element(page.getByRole("button", { name: /Choose color/ }))
      .toHaveAccessibleName("Choose color: #0d9488");
    await expectNoAxeViolations(container, "color picker default trigger name");
    unmount();
  });

  it("selects a point with one pointer action and restores trigger focus on Escape", async () => {
    const { unmount } = render(
      <ColorPicker defaultValue="#ff0000">
        <ColorPickerTrigger />
        <ColorPickerPopover>
          <ColorArea style={{ position: "relative", width: 200, height: 100 }}>
            <ColorAreaThumb style={{ position: "absolute" }} />
          </ColorArea>
          <ColorSlider channel="hue" />
          <ColorPickerInput />
        </ColorPickerPopover>
      </ColorPicker>,
    );
    const trigger = page.getByRole("button", { name: "Choose color" });
    const area = page.getByRole("group", { name: "Color" });
    const triggerElement = trigger.element();

    await act(async () => trigger.click());
    const areaElement = area.element();
    await act(async () => area.click());

    expect(areaElement.getAttribute("data-value")).toBe("#804040");
    await expectNoAxeViolations(document.body, "open color picker");
    expect(document.activeElement?.getAttribute("data-color-area-input")).toBe("saturation");

    await act(async () => userEvent.keyboard("{Escape}"));
    expect(triggerElement.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(triggerElement);
    unmount();
  });

  it.each(["controlled change", "form reset"] as const)(
    "shows a %s after leaving a focused invalid draft",
    async (source) => {
      const onChange = vi.fn();
      function Picker({ value }: { value?: string | undefined }) {
        return (
          <form aria-label="Color settings">
            <ColorPicker name="color" defaultValue="#ff0000" value={value} onChange={onChange}>
              <ColorPickerTrigger />
              <ColorPickerPopover aria-label="Edit color">
                <ColorPickerInput />
                <button type="button">Next control</button>
              </ColorPickerPopover>
            </ColorPicker>
          </form>
        );
      }
      const controlled = source === "controlled change";
      const { container, rerender, unmount } = render(
        <Picker value={controlled ? "#ff0000" : undefined} />,
      );
      await userEvent.tab();
      await userEvent.keyboard("{Enter}");
      const dialog = page.getByRole("dialog", { name: "Edit color" });
      const input = dialog.getByRole("textbox", { name: "Hex color" });
      await input.fill("#0d9488");
      expect(onChange).toHaveBeenLastCalledWith("#0d9488");
      await input.fill("not-a-color");
      await userEvent.keyboard("{Enter}");
      await expect.element(input).toHaveAttribute("aria-invalid", "true");
      await expectNoAxeViolations(document.body, "open color picker with invalid Hex draft");

      if (controlled) {
        rerender(<Picker value="#0d9488" />);
        await userEvent.tab();
        await expect.element(input).toHaveValue("not-a-color");
        await expect.element(input).toHaveAttribute("aria-invalid", "true");
        await input.click();
      }

      const externalValue = controlled ? "#123456" : "#ff0000";
      if (controlled) rerender(<Picker value={externalValue} />);
      else await act(async () => container.querySelector("form")!.reset());
      await vi.waitFor(() =>
        expect(new FormData(container.querySelector("form")!).get("color")).toBe(externalValue),
      );
      await expect.element(input).toHaveFocus();
      await expect.element(input).toHaveValue("not-a-color");

      await userEvent.tab();
      await expect.element(dialog.getByRole("button", { name: "Next control" })).toHaveFocus();
      await vi.waitFor(() =>
        expect((input.element() as HTMLInputElement).value).toBe(externalValue),
      );
      await expect.element(input).not.toHaveAttribute("aria-invalid");
      expect(onChange).toHaveBeenLastCalledWith("#0d9488");
      await expectNoAxeViolations(document.body, "open color picker after synchronizing Hex");
      unmount();
    },
  );
});
