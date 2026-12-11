import { page } from "vitest/browser";
import { describeApg, gap } from "../../test/apg/harness.js";
import { singleColumnGrid } from "../../test/apg/patterns/grid.js";
import { Tag, TagGroup, TagList } from "../index.js";

describeApg("TagGroup", singleColumnGrid, {
  ui: (
    <TagGroup>
      <TagList aria-label="Topics">
        <Tag value="design">Design</Tag>
        <Tag value="code">Code</Tag>
        <Tag value="music">Music</Tag>
      </TagList>
    </TagGroup>
  ),
  subject: {
    grid: page.getByRole("grid", { name: "Topics" }),
    rows: ["Design", "Code", "Music"].map((name) => page.getByRole("row", { name })),
  },
  exceptions: {
    "Down and Up move by a row": gap("only Left and Right move between tags"),
  },
});
