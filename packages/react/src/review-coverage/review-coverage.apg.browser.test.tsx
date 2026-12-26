import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import {
  ReviewCoverage,
  ReviewCoverageJump,
  ReviewCoverageNext,
  ReviewCoverageSection,
} from "./index.js";

const ui = (
  <ReviewCoverage revisions={{ intro: "1" }}>
    <ReviewCoverageJump value="intro">Introduction, not seen</ReviewCoverageJump>
    <ReviewCoverageNext>Go to the next unseen part</ReviewCoverageNext>
    <ReviewCoverageSection value="intro" aria-label="Introduction" dwell={60_000}>
      Hello
    </ReviewCoverageSection>
  </ReviewCoverage>
);

describeApg("ReviewCoverageJump", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Introduction, not seen" }) },
});

describeApg("ReviewCoverageNext", button, {
  ui,
  subject: { button: page.getByRole("button", { name: "Go to the next unseen part" }) },
});
