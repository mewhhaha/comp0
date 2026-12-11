import { page } from "vitest/browser";
import { deliberate, describeApg } from "../../test/apg/harness.js";
import { treeview } from "../../test/apg/patterns/treeview.js";
import { Tree, TreeGroup, TreeItem } from "../index.js";

describeApg("Tree", treeview, {
  ui: (
    <Tree aria-label="Library">
      <TreeItem value="fruit" textValue="Fruit">
        Fruit
        <TreeGroup>
          <TreeItem value="apple">Apple</TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="notes">Notes</TreeItem>
    </Tree>
  ),
  subject: {
    tree: page.getByRole("tree", { name: "Library" }),
    parent: page.getByRole("treeitem", { name: /^Fruit/ }),
    child: page.getByRole("treeitem", { name: "Apple" }),
    leaf: page.getByRole("treeitem", { name: "Notes" }),
  },
  exceptions: {
    "optional: * opens every sibling": deliberate("APG optional; not implemented"),
  },
});
