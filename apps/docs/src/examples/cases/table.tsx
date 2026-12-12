import { useState } from "react";
import {
  Checkbox,
  Resizer,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableColumn,
  TableFooter,
  TableHeader,
  TableRow,
  TableRowHeader,
} from "@comp0/react";
import { CheckIcon } from "@heroicons/react/16/solid";

export function Example() {
  const people = [
    { id: "ada", name: "Ada Lovelace", role: "Engineer", city: "London" },
    { id: "grace", name: "Grace Hopper", role: "Admiral", city: "New York" },
    { id: "mary", name: "Mary Jackson", role: "Engineer", city: "Hampton" },
  ];
  const columns = ["name", "role", "city"] as const;
  const [sort, setSort] = useState<"ascending" | "descending">("ascending");
  const [selected, setSelected] = useState<string[]>(["ada"]);
  const [widths, setWidths] = useState<Record<(typeof columns)[number], number>>({
    name: 150,
    role: 110,
    city: 110,
  });
  const rows = [...people].sort((a, b) =>
    sort === "ascending" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name),
  );
  const toggle = (id: string, on: boolean) =>
    setSelected((current) => (on ? [...current, id] : current.filter((entry) => entry !== id)));
  const toggleSort = () =>
    setSort((current) => (current === "ascending" ? "descending" : "ascending"));

  return (
    <div className="w-full max-w-md overflow-x-auto">
      <Table
        aria-multiselectable="true"
        className="w-full max-w-md table-fixed border-collapse text-base sm:text-sm"
        onRangeSelect={setSelected}
      >
        <TableCaption className="pb-3 text-left text-base font-semibold text-zinc-950 dark:text-zinc-50">
          People directory
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableColumn className="w-10 border-b border-zinc-950/10 px-2 py-2.5 outline-zinc-900 focus-visible:outline-2 dark:border-white/10 dark:outline-zinc-100">
              <span className="sr-only">Selection</span>
            </TableColumn>
            {columns.map((column) => (
              <TableColumn
                key={column}
                className="relative border-b border-zinc-950/10 px-2 py-2.5 text-left font-semibold text-zinc-950 capitalize outline-zinc-900 focus-visible:outline-2 dark:border-white/10 dark:text-zinc-50 dark:outline-zinc-100"
                style={{ width: widths[column] }}
                sort={column === "name" ? sort : undefined}
                onSort={column === "name" ? toggleSort : undefined}
                onResize={(width) => setWidths((current) => ({ ...current, [column]: width }))}
              >
                {column}
                {column === "name" && (sort === "ascending" ? " \u2191" : " \u2193")}
                <Resizer
                  aria-label={`Resize ${column} column`}
                  className="absolute inset-y-0 right-0 w-1 border-r border-zinc-950/10 outline-zinc-900 focus-visible:outline-2 data-dragging:bg-zinc-900 dark:border-white/10 dark:outline-zinc-100 dark:data-dragging:bg-zinc-100"
                  min={60}
                  max={280}
                  size={widths[column]}
                />
              </TableColumn>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((person) => (
            <TableRow
              key={person.id}
              value={person.id}
              selected={selected.includes(person.id)}
              className="data-selected:bg-zinc-100 dark:data-selected:bg-zinc-800/40"
            >
              <TableCell className="border-b border-zinc-950/5 px-2 py-2.5 outline-zinc-900 focus-visible:outline-2 dark:border-white/5 dark:outline-zinc-100">
                <Checkbox
                  aria-label={`Select ${person.name}`}
                  className="group cursor-pointer"
                  checked={selected.includes(person.id)}
                  onChange={(on) => toggle(person.id, on)}
                >
                  <span className="grid size-4 shrink-0 place-items-center rounded-sm border border-zinc-300 bg-white shadow-xs group-data-focus-visible:ring-3 group-data-focus-visible:ring-zinc-400/50 group-data-checked:border-zinc-900 group-data-checked:bg-zinc-900 dark:border-zinc-600 dark:bg-zinc-900 dark:group-data-checked:border-zinc-50 dark:group-data-checked:bg-zinc-50">
                    <CheckIcon
                      aria-hidden="true"
                      className="size-3.5 text-white invisible group-data-checked:visible dark:text-zinc-950"
                    />
                  </span>
                </Checkbox>
              </TableCell>
              <TableRowHeader className="truncate border-b border-zinc-950/5 px-2 py-2.5 text-left font-medium text-zinc-900 outline-zinc-900 focus-visible:outline-2 dark:border-white/5 dark:text-zinc-100 dark:outline-zinc-100">
                {person.name}
              </TableRowHeader>
              {[person.role, person.city].map((cell) => (
                <TableCell
                  key={cell}
                  className="truncate border-b border-zinc-950/5 px-2 py-2.5 text-zinc-700 outline-zinc-900 focus-visible:outline-2 dark:border-white/5 dark:text-zinc-200 dark:outline-zinc-100"
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableRowHeader colSpan={2} className="px-2 pt-3 text-left text-sm font-medium">
              Total
            </TableRowHeader>
            <TableCell
              className="px-2 pt-3 text-sm text-zinc-600 sm:text-right dark:text-zinc-400"
              colSpan={2}
            >
              {people.length} people
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
