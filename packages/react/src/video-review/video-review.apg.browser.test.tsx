import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { slider } from "../../test/apg/patterns/slider.js";
import { VideoReview, VideoReviewMarker, VideoReviewMedia, VideoReviewScrubber } from "../index.js";

// A video with no source has no duration or playhead; give it both so the review is ready on first render.
function playableClip(element: HTMLVideoElement | null) {
  if (!element) return;
  Object.defineProperty(element, "duration", { value: 120 });
  element.currentTime = 60;
}

const ui = (
  <VideoReview>
    <VideoReviewMedia ref={playableClip} />
    <VideoReviewScrubber aria-label="Video position" step={1} />
    <VideoReviewMarker value="note" annotation={{ kind: "frame", time: 2 }}>
      Note
    </VideoReviewMarker>
  </VideoReview>
);

describeApg("VideoReviewScrubber", slider, {
  ui,
  subject: { slider: page.getByRole("slider", { name: "Video position" }), min: 0, max: 120 },
});

describeApg("VideoReviewMarker", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Note" }) },
});
