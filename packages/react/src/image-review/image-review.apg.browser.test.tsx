import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { ImageReview, ImageReviewMarker } from "../index.js";

describeApg("ImageReviewMarker", button, {
  ui: (
    <ImageReview as="div">
      <ImageReviewMarker value="ink" annotation={{ kind: "point", x: 0.5, y: 0.2 }}>
        Check the ink alignment
      </ImageReviewMarker>
    </ImageReview>
  ),
  subject: { button: page.getByRole("button", { name: "Check the ink alignment" }) },
});
