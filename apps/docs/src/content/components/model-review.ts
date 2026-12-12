import { component } from "../define.js";
import image from "./image-review.js";

const snippet =
  '<ImageReview\n  value={selected}\n  onChange={selectView}\n  mode={adding ? "point" : undefined}\n  onCreate={pickSurface}\n>\n  <ImageReviewSurface aria-label="Lighthouse model">\n    <canvas ref={canvas} width={960} height={600} />\n    <ImageReviewMarker value="lamp" annotation={projectedPoint}>\n      Lamp\n    </ImageReviewMarker>\n    <ImageReviewPreview />\n  </ImageReviewSurface>\n  <ImageReviewComment value="lamp">Warm up the lamp.</ImageReviewComment>\n</ImageReview>;';

export default component({
  slug: "model-review",
  title: "3D Model Review",
  group: "navigation",
  summary: "Orbit a miniature lighthouse, pin feedback to its surface and return to a saved view.",
  analogy: "A turntable with notes that move with the object.",
  whenToUse:
    "Use this example when feedback depends on a particular angle or detail of a 3D asset.",
  steps: {
    main: "Fit ImageReviewSurface to the canvas. Let dragging orbit the camera until someone chooses Add pin.",
    supporting:
      "In point mode, use the renderer to find the nearest surface under the cursor. Save that 3D position and the camera settings with the note.",
    behavior:
      "Project each anchor back into the current view. Hide markers behind the model and let every comment restore its saved view.",
    code: snippet,
  },
  snippet,
  imports: image.imports,
  parts: image.parts.map((part) => {
    if (part.name === "ImageReviewSurface")
      return { ...part, description: "The canvas area where reviewers orbit or place a pin." };
    if (part.name === "ImageReviewMarker")
      return { ...part, description: "A pin at a visible 3D point projected onto the canvas." };
    return part;
  }),
  keyboard: [
    {
      keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
      action:
        "Rotate or tilt the focused model. In pin mode move the cursor, holding Shift for larger steps.",
    },
    {
      keys: ["Enter", "Space"],
      action: "Place a pin in pin mode or select a focused note to restore its view.",
    },
    { keys: ["Escape"], action: "Cancel pin placement or discard a draft." },
  ],
  stateHooks: image.stateHooks,
  form: "This example keeps notes in memory. Persist the model version, surface position, camera and comment together to reopen a review later.",
  accessibility: [
    "Provide rotation, tilt and zoom controls as alternatives to dragging.",
    "Describe the scene and announce what lies under the keyboard cursor.",
    "Keep every note available in a list, including notes on the far side of the model.",
  ],
  related: ["animation-viewer", "image-review", "video-review", "audio-review"],
});
