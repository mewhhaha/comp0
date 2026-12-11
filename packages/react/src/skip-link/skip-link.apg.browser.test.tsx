import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { link } from "../../test/apg/patterns/link.js";
import { SkipLink } from "../index.js";

describeApg("SkipLink", link, {
  ui: (
    <>
      <SkipLink href="#main">Skip to content</SkipLink>
      <main id="main">Content</main>
    </>
  ),
  subject: { link: page.getByRole("link", { name: "Skip to content" }) },
});
