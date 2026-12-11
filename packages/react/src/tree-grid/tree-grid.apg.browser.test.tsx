import { page } from "vitest/browser";
import { describeApg, focus } from "../../test/apg/harness.js";
import { treegrid } from "../../test/apg/patterns/treegrid.js";
import { TreeGrid, TreeGridCell, TreeGridColumn, TreeGridRow, TreeGridRowGroup } from "../index.js";

const parent = page.getByRole("row", { name: /^src/ });

describeApg("TreeGrid", treegrid, {
  ui: (
    <TreeGrid aria-label="Project files">
      <TreeGridRowGroup as="thead">
        <TreeGridRow>
          <TreeGridColumn>Name</TreeGridColumn>
          <TreeGridColumn>Kind</TreeGridColumn>
        </TreeGridRow>
      </TreeGridRowGroup>
      <TreeGridRowGroup>
        <TreeGridRow value="src">
          <TreeGridCell>src</TreeGridCell>
          <TreeGridCell>Folder</TreeGridCell>
        </TreeGridRow>
        <TreeGridRow value="components" parentValue="src">
          <TreeGridCell>components</TreeGridCell>
          <TreeGridCell>Folder</TreeGridCell>
        </TreeGridRow>
        <TreeGridRow value="readme">
          <TreeGridCell>README.md</TreeGridCell>
          <TreeGridCell>File</TreeGridCell>
        </TreeGridRow>
      </TreeGridRowGroup>
    </TreeGrid>
  ),
  subject: {
    grid: page.getByRole("treegrid", { name: "Project files" }),
    parent,
    child: page.getByRole("row", { name: /^components/ }),
    leaf: page.getByRole("row", { name: /^README/ }),
    focusParent: () => focus(parent),
  },
});
