import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { button } from "../../test/apg/patterns/button.js";
import { Suggestion, Suggestions } from "../index.js";

describeApg("Suggestion", button, {
  ui: (
    <Suggestions aria-label="Quick replies">
      <Suggestion value="Tell me more">Tell me more</Suggestion>
      <Suggestion value="Summarize">Summarize</Suggestion>
    </Suggestions>
  ),
  subject: { button: page.getByRole("button", { name: "Tell me more" }) },
});
