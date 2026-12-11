import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { multiThumbSlider, slider } from "../../test/apg/patterns/slider.js";
import { RangeSlider, RangeSliderThumb, RangeSliderTrack } from "../index.js";

const ui = (
  <RangeSlider aria-label="Price" defaultValue={[30, 70]}>
    <RangeSliderTrack>
      <RangeSliderThumb thumb="start" aria-label="Minimum price" />
      <RangeSliderThumb thumb="end" aria-label="Maximum price" />
    </RangeSliderTrack>
  </RangeSlider>
);

const low = page.getByRole("slider", { name: "Minimum price" });
const high = page.getByRole("slider", { name: "Maximum price" });

describeApg("RangeSlider start thumb", slider, {
  ui,
  subject: { slider: low, min: 0, max: 70 },
});

describeApg("RangeSlider end thumb", slider, {
  ui,
  subject: { slider: high, min: 30, max: 100 },
});

describeApg("RangeSlider", multiThumbSlider, {
  ui,
  subject: { low, high },
});
