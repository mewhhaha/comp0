import { component, p, prop } from "../define.js";

export default component({
  slug: "video-review",
  title: "Video Review",
  group: "navigation",
  summary: "Select a video frame or segment, then seek to feedback on the timeline.",
  analogy: "Play the clip, mark a time, and attach feedback at that point.",
  whenToUse: "Use it when feedback refers to a particular moment or range in recorded footage.",
  steps: {
    main: "Place VideoReviewMedia and a labelled VideoReviewScrubber inside VideoReview.",
    supporting:
      "Use VideoReviewCapture to capture a frame or either segment boundary at the playhead. Read value and onChange to save comments in your application.",
    behavior:
      "Render each saved comment as a VideoReviewAnnotation. A native button seeks back to its time, and VideoReviewSelectionRange exposes the current selection for styling.",
    code: '<VideoReview>\n  <VideoReviewMedia src="/clip.mp4" />\n  <VideoReviewScrubber aria-label="Video position" />\n  <VideoReviewCapture edge="frame">Use current frame</VideoReviewCapture>\n  <VideoReviewCapture edge="start">Set segment start</VideoReviewCapture>\n  <VideoReviewCapture edge="end">Set segment end</VideoReviewCapture>\n</VideoReview>;',
  },
  imports: [
    "VideoReview",
    "VideoReviewMedia",
    "VideoReviewScrubber",
    "VideoReviewCapture",
    "VideoReviewAnnotation",
    "VideoReviewSelectionRange",
  ],
  snippet:
    '<VideoReview><VideoReviewMedia src="/clip.mp4" /><VideoReviewScrubber aria-label="Video position" /><VideoReviewCapture edge="frame">Use current frame</VideoReviewCapture></VideoReview>',
  parts: [
    p("VideoReview", "root", "Shares playback and time selection between the parts.", false, true, [
      prop("as", "ElementType", "Optional element for wrapping the review."),
      prop(
        "value",
        "VideoReviewSelection",
        "Controlled selection, either a frame time or a segment with a start and end in seconds.",
      ),
      prop(
        "defaultValue",
        "VideoReviewSelection",
        "Initial selection. Defaults to the first frame.",
      ),
      prop(
        "onChange",
        "(selection: VideoReviewSelection) => void",
        "Receives a captured frame, updated segment, or chosen annotation range.",
      ),
    ]),
    p(
      "VideoReviewMedia",
      "content",
      "The native video element. Supply one per review, with the controls and accessible alternatives your source needs.",
    ),
    p(
      "VideoReviewScrubber",
      "input",
      "Labelled native range input for the playback position. Times and step are in seconds. The default step is 0.01 seconds.",
    ),
    p(
      "VideoReviewCapture",
      "trigger",
      "Pauses playback and captures the playhead time.",
      true,
      false,
      [
        prop(
          "edge",
          '"frame" | "start" | "end"',
          "Captures a frame or sets the named boundary of the segment.",
        ),
      ],
    ),
    p(
      "VideoReviewAnnotation",
      "item",
      "Host-rendered comment button that pauses and seeks to its frame or segment start.",
      true,
      false,
      [
        prop("value", "string", "Unique comment identity."),
        prop("position", "VideoReviewSelection", "Frame or segment position for the comment."),
      ],
    ),
    p(
      "VideoReviewSelectionRange",
      "value",
      "Decorative element exposing the current selection's range for styling.",
    ),
  ],
  keyboard: [
    {
      keys: ["Tab"],
      action: "Moves among the video controls, scrubber, capture buttons, and comments.",
    },
    { keys: ["ArrowLeft", "ArrowRight"], action: "Moves the focused scrubber by one step." },
    { keys: ["Home", "End"], action: "Moves the focused scrubber to the video's start or end." },
    {
      keys: ["Enter", "Space"],
      action: "Captures a time or seeks to a comment when its button is focused.",
    },
  ],
  stateHooks: [
    {
      attribute: "[data-kind='frame']",
      on: "VideoReviewAnnotation, VideoReviewSelectionRange",
      meaning: "The annotation or selection covers one frame.",
    },
    {
      attribute: "[data-kind='segment']",
      on: "VideoReviewAnnotation, VideoReviewSelectionRange",
      meaning: "The annotation or selection covers a range of time.",
    },
    {
      attribute: "[aria-pressed='true']",
      on: "VideoReviewAnnotation",
      meaning: "The comment is the active annotation.",
    },
  ],
  form: "Store the selected time or range alongside the comment in the host application. Video Review does not submit form values or save comments.",
  accessibility: [
    "Label the scrubber and each capture button. Keep comment text visible on timeline buttons so their purpose does not depend on marker color.",
    "Provide captions and any other accessible alternative appropriate to your video source. The built-in media element retains the browser's playback controls by default.",
    "Use the inherited CSS custom properties --comp0-video-review-start and --comp0-video-review-end to position timeline markers. Both represent percentages of the loaded video's duration. Provide a visible or announced text equivalent for the selected time.",
  ],
  related: ["timeline", "slider"],
});
