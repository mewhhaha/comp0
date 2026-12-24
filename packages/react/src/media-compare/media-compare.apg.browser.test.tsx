import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { slider } from "../../test/apg/patterns/slider.js";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareSurface,
  MediaCompareSwitch,
  MediaCompareVersion,
} from "../index.js";

describeApg("MediaCompareHandle", slider, {
  ui: (
    <MediaCompare>
      <MediaCompareSurface>
        <MediaCompareVersion value="before">First</MediaCompareVersion>
        <MediaCompareVersion value="after">Second</MediaCompareVersion>
        <MediaCompareHandle aria-label="Compare drafts" />
      </MediaCompareSurface>
    </MediaCompare>
  ),
  subject: { slider: page.getByRole("slider", { name: "Compare drafts" }), min: 0, max: 100 },
});

describeApg("MediaCompareSwitch", button, {
  ui: (
    <MediaCompare mode="switch">
      <MediaCompareSwitch>Second draft</MediaCompareSwitch>
    </MediaCompare>
  ),
  subject: { button: page.getByRole("button", { name: "Second draft" }) },
});
