import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { slider } from "../../test/apg/patterns/slider.js";
import { Slider } from "../index.js";

describeApg("Slider", slider, {
  ui: <Slider aria-label="Volume" defaultValue={50} />,
  subject: { slider: page.getByRole("slider", { name: "Volume" }), min: 0, max: 100 },
});
