import { expect, it, vi } from "vitest";
import { commands, page } from "vitest/browser";
import { render } from "../../test/render.js";
import { RangeSlider, RangeSliderThumb, RangeSliderTrack } from "../index.js";

it("moves the thumb only when a primary-button drag starts on it", async () => {
  const onChange = vi.fn();
  const { unmount } = render(
    <RangeSlider
      aria-label="Price range"
      defaultValue={[3, 9]}
      max={10}
      step={3}
      onChange={onChange}
    >
      <RangeSliderTrack data-track="" style={{ width: 200, height: 20, position: "relative" }}>
        <RangeSliderThumb
          thumb="start"
          aria-label="Start price"
          data-start=""
          style={{ position: "absolute", left: 50, top: 0, width: 20, height: 20 }}
        />
        <RangeSliderThumb thumb="end" aria-label="End price" />
      </RangeSliderTrack>
    </RangeSlider>,
  );
  const thumb = page.getByRole("slider", { name: "Start price" });
  await commands.pointerSequence([
    { type: "move", selector: "[data-start]", x: 1 },
    { type: "down", button: "right" },
    { type: "move", selector: "[data-track]", x: 130, steps: 10 },
    { type: "up", button: "right" },
  ]);
  await expect.element(thumb).toHaveAttribute("aria-valuenow", "3");
  expect(onChange).not.toHaveBeenCalled();

  await commands.pointerSequence([
    { type: "move", selector: "[data-start]" },
    { type: "down" },
    { type: "move", selector: "[data-track]", x: 130, steps: 10 },
    { type: "up" },
  ]);
  await expect.element(thumb).toHaveFocus();
  await expect.element(thumb).toHaveAttribute("aria-valuenow", "6");
  expect(onChange).toHaveBeenLastCalledWith([6, 9]);
  unmount();
});
