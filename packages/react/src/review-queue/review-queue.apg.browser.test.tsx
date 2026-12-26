import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import {
  ReviewQueue,
  ReviewQueueApprove,
  ReviewQueueItem,
  ReviewQueueReject,
  ReviewQueueUndo,
} from "./index.js";

const ui = (
  <ReviewQueue
    aria-label="Changes"
    values={["price", "terms"]}
    defaultDecisions={{ terms: "approved" }}
  >
    <ReviewQueueItem value="price" aria-label="Price">
      <ReviewQueueReject>Reject</ReviewQueueReject>
      <ReviewQueueApprove>Approve</ReviewQueueApprove>
    </ReviewQueueItem>
    <ReviewQueueUndo>Undo</ReviewQueueUndo>
  </ReviewQueue>
);

describeApg("ReviewQueueApprove", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Approve" }) },
});

describeApg("ReviewQueueReject", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Reject" }) },
});
