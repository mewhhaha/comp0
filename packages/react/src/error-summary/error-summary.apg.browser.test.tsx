import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg, deliberate } from "../../test/apg/harness.js";
import { alert } from "../../test/apg/patterns/alert.js";
import { link } from "../../test/apg/patterns/link.js";
import {
  ErrorSummary,
  ErrorSummaryLink,
  ErrorSummaryList,
  ErrorSummaryTitle,
  type ErrorSummaryProps,
} from "../index.js";

function Fixture(props: ErrorSummaryProps) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setShown(true)}>
        Submit
      </button>
      {shown && (
        <ErrorSummary {...props}>
          <ErrorSummaryTitle>There is a problem</ErrorSummaryTitle>
          <ErrorSummaryList>
            <li>
              <ErrorSummaryLink href="#email">Enter your email</ErrorSummaryLink>
            </li>
          </ErrorSummaryList>
        </ErrorSummary>
      )}
    </>
  );
}

const subject = {
  trigger: page.getByRole("button", { name: "Submit" }),
  alert: page.getByRole("alert", { name: "There is a problem" }),
};

describeApg("ErrorSummary", alert, {
  ui: <Fixture />,
  subject,
  exceptions: {
    "appearing has the alert role and leaves focus alone": deliberate(
      "it takes focus by default, so people land on the errors after submitting",
    ),
  },
});

describeApg("ErrorSummary without autoFocus", alert, {
  ui: <Fixture autoFocus={false} />,
  subject,
});

describeApg("ErrorSummaryLink", link, {
  ui: (
    <ErrorSummary>
      <ErrorSummaryTitle>There is a problem</ErrorSummaryTitle>
      <ErrorSummaryList>
        <li>
          <ErrorSummaryLink href="#email">Enter your email</ErrorSummaryLink>
        </li>
      </ErrorSummaryList>
    </ErrorSummary>
  ),
  subject: { link: page.getByRole("link", { name: "Enter your email" }) },
});
