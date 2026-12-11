import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { singleColumnGrid } from "../../test/apg/patterns/grid.js";
import { Button, GridList, GridListItem } from "../index.js";

describeApg("GridList", singleColumnGrid, {
  ui: (
    <GridList aria-label="Files">
      {["Report", "Photos", "Music"].map((name) => (
        <GridListItem key={name} value={name} textValue={name}>
          {name} <Button>Share</Button>
        </GridListItem>
      ))}
    </GridList>
  ),
  subject: {
    grid: page.getByRole("grid", { name: "Files" }),
    rows: [/^Report/, /^Photos/, /^Music/].map((name) => page.getByRole("row", { name })),
  },
});
