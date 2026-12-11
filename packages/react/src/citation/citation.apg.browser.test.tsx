import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { link } from "../../test/apg/patterns/link.js";
import { Citation, Citations, Source, Sources } from "../index.js";

describeApg("Citation", link, {
  ui: (
    <Citations as="div">
      <p>
        High-altitude tea grows slowly
        <Citation value="atlas" />.
      </p>
      <Sources aria-label="Sources">
        <Source href="https://example.com/tea-atlas" title="The World Tea Atlas" value="atlas" />
      </Sources>
    </Citations>
  ),
  subject: { link: page.getByRole("link", { name: "Source 1: The World Tea Atlas" }) },
});
