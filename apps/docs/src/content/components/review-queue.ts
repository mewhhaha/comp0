import { component, p, prop } from "../define.js";

export default component({
  slug: "review-queue",
  title: "Review Queue",
  group: "navigation",
  summary:
    "Work through many changes quickly: approve or reject one at a time, or a group at once.",
  analogy: "Like sorting mail over the bin, with a hand free to take a letter back out.",
  whenToUse:
    "Use it when a model or a team produces more than a person can read closely, so the risky things come first and alike ones go together. For changes inside one text use Edit Review.",
  steps: {
    main: "Give ReviewQueue the values of every item in the order to review them. Sort them by risk yourself; the queue keeps your order.",
    supporting:
      "Render a ReviewQueueItem for each, with a title and two buttons. Put alike items in a ReviewQueueGroup, where a button directly inside decides everything still waiting.",
    behavior:
      "Each decision moves focus to the next waiting item, and undo takes the last one back. Keep decisions in your own state to save them or to show progress.",
    code: '<ReviewQueue\n  aria-label="Changes"\n  values={["price", "typo", "comma"]}\n  decisions={decisions}\n  onDecisionsChange={setDecisions}\n>\n  <ReviewQueueItem value="price" swipe>\n    <ReviewQueueTitle>Evening price</ReviewQueueTitle>\n    <ReviewQueueReject>Reject</ReviewQueueReject>\n    <ReviewQueueApprove>Approve</ReviewQueueApprove>\n  </ReviewQueueItem>\n  <ReviewQueueGroup values={["typo", "comma"]}>\n    <ReviewQueueTitle>Small fixes</ReviewQueueTitle>\n    <ReviewQueueApprove>Approve both</ReviewQueueApprove>\n  </ReviewQueueGroup>\n  <ReviewQueueUndo>Undo</ReviewQueueUndo>\n</ReviewQueue>;',
  },
  imports: [
    "ReviewQueue",
    "ReviewQueueApprove",
    "ReviewQueueGroup",
    "ReviewQueueItem",
    "ReviewQueueReject",
    "ReviewQueueTitle",
    "ReviewQueueUndo",
  ],
  snippet:
    '<ReviewQueue aria-label="Changes" values={["price", "typo"]}><ReviewQueueItem value="price"><ReviewQueueTitle>Evening price</ReviewQueueTitle><ReviewQueueReject>Reject</ReviewQueueReject><ReviewQueueApprove>Approve</ReviewQueueApprove></ReviewQueueItem><ReviewQueueGroup values={["typo"]}><ReviewQueueTitle>Small fixes</ReviewQueueTitle><ReviewQueueApprove>Approve all</ReviewQueueApprove></ReviewQueueGroup><ReviewQueueUndo>Undo</ReviewQueueUndo></ReviewQueue>',
  parts: [
    p("ReviewQueue", "root", "Holds the order, the decisions and the undo steps.", true, false, [
      prop("values", "readonly string[]", "Every item in the order to review them."),
      prop(
        "value / defaultValue",
        "string",
        "The item being looked at; an empty string is the first one still waiting.",
      ),
      prop("onChange", "(value: string) => void", "Receives the item the person moved to."),
      prop(
        "decisions / defaultDecisions",
        "ReviewQueueDecisions",
        'An object with "approved" or "rejected" for each decided value.',
      ),
      prop(
        "onDecisionsChange",
        "(decisions: ReviewQueueDecisions) => void",
        "Receives all decisions after a verdict or an undo.",
      ),
    ]),
    p("ReviewQueueUndo", "trigger", "Takes back the last decision, a whole group at once."),
    p("ReviewQueueGroup", "region", "Items that are alike.", true, true, [
      prop(
        "values",
        "readonly string[]",
        "The items in the group, also while they are folded away.",
      ),
    ]),
    p("ReviewQueueItem", "item", "One thing to decide on.", true, false, [
      prop("value", "string", "One of the queue's values."),
      prop(
        "swipe",
        "boolean",
        "Lets touch and pen approve or reject by swiping sideways. Off by default.",
      ),
    ]),
    p("ReviewQueueTitle", "label", "Names the item or group it is in and describes its buttons."),
    p("ReviewQueueReject", "trigger", "Rejects the item, or what is waiting in the group."),
    p("ReviewQueueApprove", "trigger", "Approves the item, or what is waiting in the group."),
  ],
  keyboard: [
    { keys: ["Tab"], action: "Moves through the buttons. The item with focus is the current one." },
    {
      keys: ["Enter"],
      action: "Decides, then moves to the same button on the next waiting item.",
    },
    {
      keys: ["ArrowRight"],
      action: "Approves the focused item. In right-to-left pages, rejects it.",
    },
    {
      keys: ["ArrowLeft"],
      action: "Rejects the focused item. In right-to-left pages, approves it.",
    },
    {
      keys: ["ArrowDown", "ArrowUp"],
      action: "Moves to the next or previous item without deciding.",
    },
    { keys: ["Ctrl", "Z"], action: "Undoes the last decision and returns to it." },
  ],
  stateHooks: [
    { attribute: "[data-current]", on: "ReviewQueueItem", meaning: "The item being looked at." },
    { attribute: "[data-verdict]", on: "ReviewQueueItem", meaning: "approved or rejected." },
    {
      attribute: "[data-dragging]",
      on: "ReviewQueueItem",
      meaning: "The item is being swiped.",
    },
    {
      attribute: "[data-swipe]",
      on: "ReviewQueueItem",
      meaning: "The verdict that letting go now would give: approved or rejected.",
    },
    {
      attribute: "--comp0-review-queue-swipe",
      on: "ReviewQueueItem",
      meaning: "How far the item is swiped, as a length to translate it by.",
    },
    {
      attribute: "[data-decided]",
      on: "ReviewQueueGroup",
      meaning: "Every item in the group has a verdict.",
    },
  ],
  form: "ReviewQueue creates no form values. Save the decisions you receive from onDecisionsChange.",
  accessibility: [
    "Say each verdict in words on the item, not only with a color, and announce progress such as “2 of 7 reviewed” with Status.",
    "Swiping is an extra. Keep both buttons, which work with every kind of input.",
    "Holding a key down never decides more than one item, because the next one was not read yet.",
    "Focus stops at a folded group but never on its button, so pressing Enter through single items cannot approve a group by surprise.",
    "The arrow keys only decide while the item or one of its verdict buttons has focus. Other controls inside an item keep their own keys.",
    "When nothing is left to decide, focus moves to the queue itself. Give it a visible focus style.",
  ],
  related: ["edit-review", "review-coverage", "tool-call", "discussion"],
});
