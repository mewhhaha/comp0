import { page } from "vitest/browser";
import { deliberate, describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import { Reasoning, ReasoningContent, ReasoningSummary } from "../index.js";

describeApg("Reasoning", disclosure, {
  ui: (
    <Reasoning>
      <ReasoningSummary>Thought for 4 seconds</ReasoningSummary>
      <ReasoningContent as="section" aria-label="Reasoning steps">
        <p>Compared both options.</p>
      </ReasoningContent>
    </Reasoning>
  ),
  subject: {
    button: page.getByText("Thought for 4 seconds"),
    content: page.getByRole("region", { name: "Reasoning steps" }),
  },
  exceptions: {
    "the control is a named button": deliberate(
      "a native summary has no ARIA button role, but browsers expose it as a disclosure control",
    ),
  },
});
