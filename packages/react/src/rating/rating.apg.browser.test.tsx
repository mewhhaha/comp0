import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { radio } from "../../test/apg/patterns/radio.js";
import { Rating, RatingItem } from "../index.js";

describeApg("Rating", radio, {
  ui: (
    <Rating aria-label="Rate your stay">
      <RatingItem value={1} inputProps={{ "aria-label": "1 star" }} />
      <RatingItem value={2} inputProps={{ "aria-label": "2 stars" }} />
      <RatingItem value={3} inputProps={{ "aria-label": "3 stars" }} />
    </Rating>
  ),
  subject: {
    group: page.getByRole("radiogroup", { name: "Rate your stay" }),
    radios: ["1 star", "2 stars", "3 stars"].map((name) => page.getByRole("radio", { name })),
  },
});
