import { page } from "vitest/browser";
import { deliberate, describeApg } from "../../test/apg/harness.js";
import { disclosure } from "../../test/apg/patterns/disclosure.js";
import { Disclosure, DisclosurePanel, DisclosureTrigger } from "../index.js";

describeApg("Disclosure", disclosure, {
  ui: (
    <Disclosure>
      <DisclosureTrigger>Shipping details</DisclosureTrigger>
      <DisclosurePanel as="section" aria-label="Shipping information">
        <p>Ships in two days.</p>
      </DisclosurePanel>
    </Disclosure>
  ),
  subject: {
    button: page.getByText("Shipping details"),
    content: page.getByRole("region", { name: "Shipping information" }),
  },
  exceptions: {
    "the control is a named button": deliberate(
      "a native summary has no ARIA button role, but browsers expose it as a disclosure control",
    ),
  },
});
