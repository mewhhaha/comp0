import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { landmarks } from "../../test/apg/patterns/landmarks.js";
import { link } from "../../test/apg/patterns/link.js";
import { TableOfContents, TableOfContentsLink } from "../index.js";

const ui = (
  <>
    <TableOfContents>
      <TableOfContentsLink value="install">Install</TableOfContentsLink>
    </TableOfContents>
    <h2 id="install">Install</h2>
  </>
);

describeApg("TableOfContents", landmarks, {
  ui,
  subject: {
    landmark: page.getByRole("navigation", { name: "On this page" }),
    role: "navigation",
  },
});

describeApg("TableOfContentsLink", link, {
  ui,
  subject: { link: page.getByRole("link", { name: "Install" }) },
});
