import { component, p, prop } from "../define.js";

const snippet =
  '<MediaCompare mode="wipe">\n  <MediaCompareSurface>\n    <MediaCompareVersion value="before">\n      <img src="/draft.jpg" alt="Draft poster" />\n    </MediaCompareVersion>\n    <MediaCompareVersion value="after">\n      <img src="/final.jpg" alt="Final poster" />\n    </MediaCompareVersion>\n    <MediaCompareHandle aria-label="Compare draft and final" />\n  </MediaCompareSurface>\n</MediaCompare>;';

export default component({
  slug: "media-compare",
  title: "Media Compare",
  group: "navigation",
  summary:
    "Compare two versions of an image, video, 3D model or recording: slide, fade, side by side, difference or switch.",
  analogy: "Two prints on a light table: slide one over the other and see what changed.",
  whenToUse:
    "Use it when a reviewer has to see or hear what changed between two versions. For a table of plans or products, use Comparison.",
  steps: {
    main: "Put both versions in one MediaCompareSurface, each in a MediaCompareVersion. They hold any media, as long as both have the same size.",
    supporting:
      "Add a MediaCompareHandle and place it at --comp0-media-compare-position. Dragging anywhere on the surface moves it too. For video and sound, use MediaCompareMedia with MediaComparePlay and MediaCompareScrubber, which keep both versions at the same moment.",
    behavior:
      "Pass mode to choose how the versions meet. Wipe splits them at the handle, onion-skin fades between them, difference shows what changed in anything but black, switch shows one at a time and side-by-side leaves the layout to you.",
    code: snippet,
  },
  snippet,
  imports: [
    "MediaCompare",
    "MediaCompareSurface",
    "MediaCompareVersion",
    "MediaCompareMedia",
    "MediaCompareHandle",
    "MediaCompareSwitch",
    "MediaComparePlay",
    "MediaCompareScrubber",
  ],
  parts: [
    p(
      "MediaCompare",
      "root",
      "Shares the mode, the position and playback between the parts.",
      false,
      false,
      [
        prop("as", "ElementType", "Optional element for wrapping the comparison."),
        prop(
          "mode",
          '"wipe" | "onion-skin" | "side-by-side" | "difference" | "switch"',
          'How the versions are shown against each other. Defaults to "wipe".',
        ),
        prop(
          "value / defaultValue",
          "number",
          "Position of the handle from 0 to 100: the seam of a wipe, or how far an onion skin has faded to the second version. Defaults to 50.",
        ),
        prop("onChange", "(value: number) => void", "Reports the position while it moves."),
        prop(
          "shown / defaultShown",
          '"before" | "after"',
          "The version a switch shows. In side-by-side and difference it is the version that is heard.",
        ),
        prop(
          "onShownChange",
          '(shown: "before" | "after") => void',
          "Reports the version picked with MediaCompareSwitch.",
        ),
      ],
    ),
    p(
      "MediaCompareSurface",
      "region",
      "The box both versions share. Drag left or right on it, or click a spot, to move the position. It stacks the versions in every mode but side-by-side. Give backgrounds to the versions instead of the surface, so they do not blend in.",
    ),
    p(
      "MediaCompareVersion",
      "item",
      "One version, holding an image, a video, a canvas or a drawing of a sound.",
      true,
      false,
      [
        prop(
          "value",
          '"before" | "after"',
          "Which version this is. A wipe shows before up to the handle and after beyond it.",
        ),
      ],
    ),
    p(
      "MediaCompareMedia",
      "item",
      'The video of a version, or its sound with as="audio". The comparison sets its volume.',
      true,
      true,
    ),
    p(
      "MediaCompareHandle",
      "trigger",
      "The slider that moves the position. It renders nothing in the modes without one. Pass aria-valuetext to localize the announced shares.",
      true,
      true,
      [
        prop(
          "step",
          "number",
          "Percent moved by an arrow key. Page Up and Page Down move ten steps. Defaults to 1.",
        ),
      ],
    ),
    p(
      "MediaCompareSwitch",
      "trigger",
      "Toggle button that flips between the versions and is pressed while the second one is chosen. Disabled in the wipe and onion-skin modes, where the handle decides.",
      true,
      true,
    ),
    p(
      "MediaComparePlay",
      "trigger",
      "Plays or pauses both versions. Disabled until they have loaded.",
      true,
      true,
      [
        prop(
          "playLabel",
          "string",
          'Accessible name while paused. Defaults to "Play both versions".',
        ),
        prop(
          "pauseLabel",
          "string",
          'Accessible name while playing. Defaults to "Pause both versions".',
        ),
      ],
    ),
    p(
      "MediaCompareScrubber",
      "input",
      "Labelled native range input that seeks both versions, in seconds. Pass aria-valuetext to localize the announced times.",
      true,
      true,
    ),
  ],
  keyboard: [
    {
      keys: ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"],
      action:
        "Moves the focused handle by one step. Right and Up increase the position, in right-to-left pages too.",
    },
    { keys: ["PageUp", "PageDown"], action: "Moves the focused handle by ten steps." },
    {
      keys: ["Home", "End"],
      action: "Moves the handle to the left or right edge, or the scrubber to the start or end.",
    },
    {
      keys: ["Enter", "Space"],
      action: "Flips the version or starts and stops playback on a focused button.",
    },
  ],
  stateHooks: [
    {
      attribute: "[data-mode]",
      on: "MediaCompareSurface",
      meaning: "The current mode, for the side-by-side layout.",
    },
    {
      attribute: "[data-dragging]",
      on: "MediaCompareSurface, MediaCompareHandle",
      meaning: "The position is being dragged.",
    },
    {
      attribute: "[data-value]",
      on: "MediaCompareVersion",
      meaning: "Which version this is, before or after.",
    },
    {
      attribute: "[data-selected]",
      on: "MediaCompareSwitch",
      meaning: "The second version is chosen.",
    },
    {
      attribute: "[data-playing]",
      on: "MediaComparePlay",
      meaning: "Both versions are playing.",
    },
  ],
  form: "Media Compare does not submit a value. To record a verdict, put your own form beside it. The surface exposes --comp0-media-compare-position and the scrubber --comp0-media-compare-progress, both percentages.",
  accessibility: [
    "Describe what differs in the text alternatives of the two versions. A difference picture or a wipe says nothing to someone who cannot see it.",
    "Label the handle with what it compares. It announces how much of each version is showing.",
    "Clicking a spot and the arrow keys do everything dragging does. Vertical swipes on the surface still scroll the page.",
    "A child that handles its own drags, such as a canvas that orbits, keeps them by calling preventDefault on pointerdown. The handle still moves the comparison.",
    "Only one full level of sound plays at a time: an onion skin crossfades, a wipe over sound changes version when playback reaches the handle, and the other modes follow MediaCompareSwitch. iOS does not let a page set the volume, so there a crossfade becomes a switch at the middle.",
    "Match the loudness of two recordings before comparing them, because the louder one tends to sound better.",
  ],
  related: ["image-review", "video-review", "audio-review", "model-review", "comparison"],
  moreExamples: [
    {
      id: "video",
      title: "Video grades",
      description: "Play an ungraded and a graded film together and slide between them.",
    },
    {
      id: "model",
      title: "3D models",
      description: "Turn two models with one camera and compare them from any angle.",
    },
    {
      id: "audio",
      title: "Audio mixes",
      description: "Split the timeline, crossfade or switch between two mixes while they play.",
    },
  ],
});
