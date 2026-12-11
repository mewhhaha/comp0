import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { TextReview, TextReviewComment, TextReviewPassage } from "../index.js";

const passage = "The first field reports arrived in spring.";
const anchor = { start: 4, end: 9, exact: "first", prefix: "The ", suffix: " field reports" };

describeApg("TextReviewComment", button, {
  ui: (
    <TextReview as="div" annotations={[{ value: "first", anchor }]}>
      <TextReviewPassage>{passage}</TextReviewPassage>
      <TextReviewComment value="first">Cite the field reports</TextReviewComment>
    </TextReview>
  ),
  subject: { button: page.getByRole("button", { name: "Cite the field reports" }) },
});
