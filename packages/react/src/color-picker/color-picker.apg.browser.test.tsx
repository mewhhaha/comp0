import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import { slider } from "../../test/apg/patterns/slider.js";
import {
  ColorArea,
  ColorPicker,
  ColorPickerInput,
  ColorPickerPopover,
  ColorPickerTrigger,
  ColorSlider,
} from "../index.js";

const inline = (
  <ColorPicker defaultValue="#4080bf">
    <ColorArea aria-label="Color" />
    <ColorSlider channel="hue" aria-label="Hue" />
  </ColorPicker>
);

describeApg("ColorSlider", slider, {
  ui: inline,
  subject: { slider: page.getByRole("slider", { name: "Hue" }), min: 0, max: 360 },
});

describeApg("ColorArea saturation", slider, {
  ui: inline,
  subject: { slider: page.getByRole("slider", { name: "Color, saturation" }), min: 0, max: 100 },
});

describeApg("ColorArea brightness", slider, {
  ui: inline,
  subject: { slider: page.getByRole("slider", { name: "Color, brightness" }), min: 0, max: 100 },
});

describeApg("ColorPickerTrigger", disclosure, {
  ui: (
    <ColorPicker defaultValue="#4080bf">
      <ColorPickerTrigger />
      <ColorPickerPopover>
        <ColorPickerInput />
      </ColorPickerPopover>
    </ColorPicker>
  ),
  subject: {
    button: page.getByRole("button", { name: "Choose color" }),
    content: page.getByRole("dialog", { name: "Color picker" }),
  },
});
