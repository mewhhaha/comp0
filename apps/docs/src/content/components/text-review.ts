import { component, p, prop } from "../define.js";

export default component({
  slug: "text-review",
  title: "Text Review",
  group: "navigation",
  summary: "Highlight a passage and discuss it in context.",
  analogy: "Margin notes that follow a passage when it wraps.",
  whenToUse: "Use it when reviewers need to discuss specific passages in a document.",
  steps: {
    main: "Wrap the passage and its review controls in TextReview. Pass the annotations your app stores.",
    supporting:
      "Use TextReviewContent for formatted text and TextReviewSelection for keyboard selection. TextReviewAdd sends the selection to your app.",
    behavior:
      "Use TextReviewHighlight for each note or thread. Style the document ranges with ::highlight(comp0-text-review) and ::highlight(comp0-text-review-active).",
    code: '<TextReview annotations={annotations} onHighlight={addHighlight}>\n  <TextReviewContent>\n    Review the <strong>field report</strong>.\n  </TextReviewContent>\n  <TextReviewSelection aria-label="Select text with the keyboard" />\n  <TextReviewAdd>Add highlight</TextReviewAdd>\n  <TextReviewHighlight annotationId="report">Field report comments</TextReviewHighlight>\n</TextReview>;',
  },
  imports: [
    "TextReview",
    "TextReviewContent",
    "TextReviewSelection",
    "TextReviewAdd",
    "TextReviewHighlight",
  ],
  snippet:
    '<TextReview annotations={annotations} onHighlight={addHighlight}><TextReviewContent>Review the field report.</TextReviewContent><TextReviewSelection aria-label="Select text with the keyboard" /><TextReviewAdd>Add highlight</TextReviewAdd><TextReviewHighlight annotationId="report">Field report comments</TextReviewHighlight></TextReview>',
  parts: [
    p(
      "TextReview",
      "root",
      "Connects the text, review controls, and host annotations.",
      false,
      false,
      [
        prop("as", "ElementType", "Renders an optional wrapper."),
        prop(
          "annotations",
          "readonly TextReviewAnnotation[]",
          "Host-owned ids and serialized text anchors.",
        ),
        prop(
          "activeId / defaultActiveId",
          "string | null",
          "Controlled or initial active annotation.",
        ),
        prop(
          "onActiveChange",
          "(id: string | null) => void",
          "Reports which highlight or thread was selected.",
        ),
        prop(
          "onHighlight",
          "(anchor: TextReviewAnchor) => void",
          "Receives UTF-16 offsets and the quoted text with its surrounding context.",
        ),
      ],
    ),
    p(
      "TextReviewContent",
      "region",
      "Selectable document text and the target for saved highlight ranges.",
      true,
      false,
    ),
    p(
      "TextReviewSelection",
      "input",
      "Read-only copy of the passage for native keyboard selection.",
      true,
      false,
    ),
    p("TextReviewAdd", "trigger", "Sends the selected anchor to the host app.", true, false),
    p(
      "TextReviewHighlight",
      "trigger",
      "Activates an annotation and brings its passage into view.",
      true,
      false,
      [prop("annotationId", "string", "The host annotation id to activate.")],
    ),
  ],
  keyboard: [
    {
      keys: ["Shift", "ArrowLeft", "ArrowRight"],
      action: "Select a passage in the read-only text area.",
    },
    { keys: ["Tab", "Enter"], action: "Reach and activate Add highlight or a saved highlight." },
  ],
  stateHooks: [
    {
      attribute: "[data-active]",
      on: "TextReviewHighlight",
      meaning: "The linked annotation is selected.",
    },
  ],
  form: "The selection field is read-only. Comment submission and storage belong to the host application.",
  accessibility: [
    "Label the keyboard selection field and keep it available alongside mouse selection.",
    "Provide a named button for each annotation so keyboard and screen-reader users can reach comments.",
    "Use text and pressed state to identify the active annotation alongside its highlight color.",
  ],
  related: ["citation", "text-area"],
});
