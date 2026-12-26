import { component, p, prop } from "../define.js";

export default component({
  slug: "review-coverage",
  title: "Review Coverage",
  group: "navigation",
  summary:
    "Shows what a person has really looked at, what only an AI checked, and what changed since.",
  analogy: "Like the line of wet paint that shows how far along the fence you are.",
  whenToUse:
    "Use it when someone signs off on work they did not make, so an approval says what was seen. It is a help for the reviewer, not proof of attention.",
  steps: {
    main: "Give ReviewCoverage the current revision of every part. A hash of the content or a version number works.",
    supporting:
      "Wrap each part in ReviewCoverageSection, or play it with ReviewCoverageMedia. Add a ReviewCoverageJump per part for the overview.",
    behavior:
      "Save the value you get from onChange. When a part gets a new revision it has to be seen again, and the others stay as they were. Use reviewCoverage to show progress or to hold back an Approve button.",
    code: 'const revisions = { intro: "1", price: "2" };\nconst { fraction } = reviewCoverage(seen, revisions);\n\n<ReviewCoverage revisions={revisions} value={seen} onChange={setSeen} machineChecked={["price"]}>\n  <ReviewCoverageNext>Next unseen</ReviewCoverageNext>\n  <ReviewCoverageSection value="intro" aria-label="Introduction">\n    …\n  </ReviewCoverageSection>\n  <ReviewCoverageSection value="price" aria-label="Price">\n    …\n  </ReviewCoverageSection>\n  <Button disabled={fraction < 1}>Approve</Button>\n</ReviewCoverage>;',
  },
  imports: [
    "reviewCoverage",
    "ReviewCoverage",
    "ReviewCoverageJump",
    "ReviewCoverageMedia",
    "ReviewCoverageNext",
    "ReviewCoverageSection",
  ],
  snippet:
    '<ReviewCoverage revisions={{ intro: "1", clip: "1" }}><ReviewCoverageJump value="intro">Introduction</ReviewCoverageJump><ReviewCoverageNext>Next unseen</ReviewCoverageNext><ReviewCoverageSection value="intro" aria-label="Introduction">Hello</ReviewCoverageSection><ReviewCoverageMedia value="clip" src="/clip.mp4" aria-label="Clip" /></ReviewCoverage>',
  parts: [
    p("ReviewCoverage", "root", "Holds what was seen of each part.", false, false, [
      prop(
        "revisions",
        "Record<string, string>",
        "Every part that needs review, with the revision it is at now.",
      ),
      prop(
        "value / defaultValue",
        "ReviewCoverageValue",
        "What the person has seen, as plain data: per part the revision and the stretches from 0 to 1.",
      ),
      prop("onChange", "(value: ReviewCoverageValue) => void", "Receives it as more is seen."),
      prop(
        "machineChecked",
        "readonly string[]",
        "Parts whose current revision a model or a test has checked. It never counts as seen.",
      ),
      prop("as", "ElementType", "Renders an element around the review."),
    ]),
    p(
      "ReviewCoverageJump",
      "trigger",
      "Goes to a part and shows how much of it was seen.",
      true,
      true,
      [prop("value", "string", "The part to go to.")],
    ),
    p("ReviewCoverageNext", "trigger", "Goes to the first part not fully seen.", true, true),
    p("ReviewCoverageSection", "region", "A part that is looked at.", true, true, [
      prop("value", "string", "One of the keys of revisions."),
      prop(
        "dwell",
        "number",
        "Milliseconds something must stay on screen to count. Defaults to 1000.",
      ),
    ]),
    p("ReviewCoverageMedia", "region", 'A video, or a recording with as="audio".', true, true, [
      prop("value", "string", "One of the keys of revisions."),
    ]),
  ],
  keyboard: [
    {
      keys: ["Enter"],
      action: "On a jump button, goes to the first place in the part that was not seen.",
    },
    { keys: ["Space"], action: "Does the same as Enter." },
  ],
  stateHooks: [
    {
      attribute: "[data-coverage]",
      on: "ReviewCoverageSection, ReviewCoverageMedia, ReviewCoverageJump",
      meaning: "unseen, partial, seen, or changed when only an earlier revision was looked at.",
    },
    {
      attribute: "[data-machine-checked]",
      on: "ReviewCoverageSection, ReviewCoverageMedia, ReviewCoverageJump",
      meaning: "A model or a test checked the current revision.",
    },
    {
      attribute: "--comp0-review-coverage",
      on: "ReviewCoverageSection, ReviewCoverageMedia, ReviewCoverageJump",
      meaning: "How much of the part was seen, from 0 to 1.",
    },
  ],
  form: "ReviewCoverage creates no form values. The record never leaves your app; tell people when you store or share it.",
  accessibility: [
    "Say each state in words, such as “Partly seen”, not only with a bar or a color.",
    "Nothing is announced while someone reads. Announce the moment everything was seen, if it matters, with Status.",
    "Time on screen says little about people who read with a screen reader or use a transcript instead of the sound. Give everyone a way to mark a part as reviewed, by adding { revision, seen: [[0, 1]] } to the value.",
    "Jump buttons move focus to the part, so give sections an accessible name. Set scroll-margin-top when a sticky header covers the top of the page.",
    "What is under a dialog or a sticky bar still counts as on screen, and a tab in the background does not.",
  ],
  related: ["review-queue", "media-compare", "text-review", "table-of-contents"],
});
