import { useState } from "react";
import { page } from "vitest/browser";
import { describeApg } from "../../test/apg/harness.js";
import { grid } from "../../test/apg/patterns/grid.js";
import { sortableTable } from "../../test/apg/patterns/table.js";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  TableRowHeader,
} from "../index.js";

function People() {
  const [sort, setSort] = useState<"ascending" | "descending">("ascending");
  const names = sort === "ascending" ? ["Ada", "Grace"] : ["Grace", "Ada"];

  return (
    <Table aria-label="People">
      <TableHeader>
        <TableRow>
          <TableColumn
            sort={sort}
            onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}
          >
            Name
          </TableColumn>
          <TableColumn>Role</TableColumn>
          <TableColumn>City</TableColumn>
        </TableRow>
      </TableHeader>
      <TableBody>
        {names.map((name) => (
          <TableRow key={name}>
            <TableRowHeader>{name}</TableRowHeader>
            <TableCell>{`${name} role`}</TableCell>
            <TableCell>{`${name} city`}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const columns = ["Name", "Role", "City"].map((name) => page.getByRole("columnheader", { name }));

describeApg("Table", grid, {
  ui: <People />,
  subject: {
    grid: page.getByRole("grid", { name: "People" }),
    cells: [
      columns,
      [
        page.getByRole("rowheader", { name: "Ada" }),
        page.getByRole("gridcell", { name: "Ada role" }),
        page.getByRole("gridcell", { name: "Ada city" }),
      ],
      [
        page.getByRole("rowheader", { name: "Grace" }),
        page.getByRole("gridcell", { name: "Grace role" }),
        page.getByRole("gridcell", { name: "Grace city" }),
      ],
    ],
  },
});

describeApg("Table", sortableTable, {
  ui: <People />,
  subject: { sorted: columns[0]!, unsorted: columns[1]!, control: columns[0]! },
});
