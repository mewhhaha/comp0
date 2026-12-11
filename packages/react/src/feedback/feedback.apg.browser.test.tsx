import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { toggleButton } from "../../test/apg/patterns/button.js";
import { Feedback, FeedbackButton } from "../index.js";

describeApg("FeedbackButton", toggleButton, {
  ui: (
    <Feedback aria-label="Rate this response">
      <FeedbackButton value="good">Good response</FeedbackButton>
      <FeedbackButton value="bad">Bad response</FeedbackButton>
    </Feedback>
  ),
  subject: { button: page.getByRole("button", { name: "Good response" }) },
});
