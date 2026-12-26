import { component } from "../define.js";
import type { ComponentPart } from "../types.js";
import composer from "./composer.js";
import discussion from "./discussion.js";
import imageReview from "./image-review.js";
import mediaCompare from "./media-compare.js";
import run from "./run.js";

const snippet =
  '<ImageReview value={spot} onChange={setSpot}>\n  <ImageReviewSurface>\n    <img src={poster} alt="Poster draft" />\n    <ImageReviewMarker\n      value="sky"\n      annotation={{ kind: "point", x: 0.7, y: 0.3 }}\n      aria-label="Sky"\n    />\n  </ImageReviewSurface>\n  <Discussion aria-label="Sky" resolved={accepted} onResolvedChange={setAccepted}>\n    <DiscussionComment>Make the sunset warmer.</DiscussionComment>\n    <Run aria-label="Progress of the fix" status={status}>\n      <RunSummary>{summary}</RunSummary>\n    </Run>\n    <MediaCompare>\n      <MediaCompareSurface>\n        <MediaCompareVersion value="before">{before}</MediaCompareVersion>\n        <MediaCompareVersion value="after">{after}</MediaCompareVersion>\n        <MediaCompareHandle aria-label="Compare before and after" />\n      </MediaCompareSurface>\n    </MediaCompare>\n    <Composer onSend={sendBack}>\n      <ComposerInput aria-label="What should change?" />\n      <ComposerSend>Send back</ComposerSend>\n    </Composer>\n    <DiscussionResolve>Accept</DiscussionResolve>\n    <DiscussionReopen>Reopen</DiscussionReopen>\n  </Discussion>\n</ImageReview>;';

const pages = [imageReview, discussion, run, mediaCompare, composer];

/** A part as its own page documents it, with what it does in this composition. */
function part(name: string, description: string, kind?: ComponentPart["kind"]): ComponentPart {
  const found = pages.flatMap(({ parts }) => parts).find((entry) => entry.name === name);
  if (!found) throw new Error(`No page documents ${name}`);
  return { ...found, description, kind: kind ?? found.kind, optional: undefined };
}

export default component({
  slug: "comment-to-fix",
  title: "Comment to Fix",
  group: "navigation",
  summary:
    "Turn a comment on a picture into a request, and judge the new version in the same place.",
  analogy: "Like a tailor's pin: it marks the spot, and comes out once the fit is right.",
  whenToUse:
    "Use this example when an AI or a colleague acts on feedback, so the request, the attempts and the decision stay with the comment.",
  steps: {
    main: "Pin comments on the picture with ImageReview, and show the Discussion of the selected one.",
    supporting:
      "Put a Run in the discussion while the fix is made, then a MediaCompare of the spot before and after.",
    behavior:
      "Accepting resolves the discussion and updates the picture; reopening takes the change back. A reply through Composer sends the version back and starts the next one.",
    code: snippet,
  },
  imports: [
    "ImageReview",
    "ImageReviewSurface",
    "ImageReviewMarker",
    "Discussion",
    "DiscussionComment",
    "DiscussionResolve",
    "DiscussionReopen",
    "Run",
    "RunSummary",
    "MediaCompare",
    "MediaCompareSurface",
    "MediaCompareVersion",
    "MediaCompareHandle",
    "Composer",
    "ComposerInput",
    "ComposerSend",
  ],
  snippet,
  parts: [
    part("ImageReviewSurface", "The picture as it is now, with every accepted fix."),
    part("ImageReviewMarker", "Marks what a comment is about and selects it."),
    part("Discussion", "Everything about one comment. It is resolved once a version is accepted."),
    part("DiscussionComment", "The request, and each reply that sent a version back."),
    part("RunSummary", "Says what is being done, and when the new version is ready."),
    part("MediaCompareSurface", "The spot before and after the fix."),
    part("MediaCompareVersion", "The spot in one version."),
    part("ComposerInput", "Says what is still wrong."),
    part("ComposerSend", "Sends the version back with that reply."),
    part("DiscussionResolve", "Accepts the version."),
    part("DiscussionReopen", "Takes the accepted version back."),
  ],
  keyboard: [
    { keys: ["Enter"], action: "On a marker, shows its comment. On a button, activates it." },
    {
      keys: ["ArrowLeft", "ArrowRight"],
      action: "On the comparison handle, shows more of one version.",
    },
    { keys: ["Enter"], action: "In the reply, sends the version back.", scope: "Composer" },
  ],
  stateHooks: [
    ...imageReview.stateHooks.filter(({ attribute }) => attribute === "[data-selected]"),
    ...discussion.stateHooks,
    ...run.stateHooks,
    ...mediaCompare.stateHooks.filter(({ attribute }) => attribute === "[data-dragging]"),
  ],
  form: "The example keeps comments and versions in page memory and stands in for the model with a timer. Send the comment, the coordinates and the version it is about to your own service.",
  accessibility: [
    "RunSummary announces when a version is ready. Keep the Run mounted when the work ends, or that last line is lost.",
    "The button or reply that starts a fix goes away while the work is done, so move focus to the discussion once it has. Composer focuses its input again after sending, which is too early.",
    "Focus stays where the person left it when a new version arrives. They may be reading another comment.",
    "Describe what changed in the alt text of each version, because the comparison itself is visual.",
  ],
  related: ["image-review", "discussion", "run", "media-compare", "audio-review"],
});
