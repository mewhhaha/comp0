import { useState } from "react";
import { PlusIcon, XMarkIcon } from "@heroicons/react/16/solid";
import {
  FilterBuilder,
  FilterBuilderAddCondition,
  FilterBuilderAddGroup,
  FilterBuilderCondition,
  FilterBuilderField,
  FilterBuilderGroup,
  FilterBuilderItems,
  FilterBuilderMatch,
  FilterBuilderOperator,
  FilterBuilderRemove,
  FilterBuilderValue,
  isFilterGroup,
  matchesFilter,
  Status,
  type FilterCondition,
  type FilterField,
  type FilterGroup,
} from "@comp0/react";

const tasks = [
  { title: "Repaint the hull", status: "open", owner: "Ada", days: 12 },
  { title: "Order new ropes", status: "done", owner: "Lin", days: 2 },
  { title: "Check the radio", status: "open", owner: "", days: 1 },
  { title: "Renew the licence", status: "waiting", owner: "Ada", days: 30 },
];

const equality = [
  { value: "is", label: "is" },
  { value: "is-not", label: "is not" },
];

const fields: FilterField[] = [
  {
    value: "status",
    label: "Status",
    operators: equality,
    options: [
      { value: "open", label: "Open" },
      { value: "waiting", label: "Waiting" },
      { value: "done", label: "Done" },
    ],
  },
  {
    value: "owner",
    label: "Owner",
    operators: [...equality, { value: "empty", label: "is empty", takesValue: false }],
  },
  {
    value: "days",
    label: "Days left",
    type: "number",
    operators: [
      { value: "under", label: "is under" },
      { value: "over", label: "is over" },
    ],
  },
];

const starting: FilterGroup = {
  id: "root",
  match: "all",
  items: [
    { id: "open", field: "status", operator: "is", value: "open" },
    {
      id: "urgent",
      match: "any",
      items: [
        { id: "soon", field: "days", operator: "under", value: "7" },
        { id: "nobody", field: "owner", operator: "empty", value: "" },
      ],
    },
  ],
};

function passes(task: (typeof tasks)[number], { field, operator, value }: FilterCondition) {
  // A condition that is not filled in yet lets everything through.
  if (value === "" && operator !== "empty") return true;
  if (field === "days") {
    return operator === "under" ? task.days < Number(value) : task.days > Number(value);
  }
  const actual = field === "owner" ? task.owner : task.status;
  if (operator === "empty") return actual === "";
  return (actual.toLowerCase() === value.toLowerCase()) === (operator === "is");
}

function Group({ value }: { value?: string }) {
  return (
    <FilterBuilderGroup
      value={value}
      aria-label={value ? undefined : "Show tasks where"}
      className="grid gap-2 rounded-xl border border-zinc-950/10 bg-white p-3 data-nested:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:data-nested:bg-zinc-800"
    >
      <div className="flex items-center gap-2">
        <FilterBuilderMatch className="min-h-10 rounded-lg border border-zinc-950/15 bg-white px-2 dark:border-white/15 dark:bg-zinc-900" />
        <span>of these match</span>
      </div>
      <FilterBuilderItems>
        {(item) => {
          if (isFilterGroup(item)) return <Group value={item.id} />;
          return (
            <FilterBuilderCondition
              value={item.id}
              className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
            >
              <FilterBuilderField className="min-h-10 w-full min-w-0 rounded-lg border border-zinc-950/15 bg-white px-2 dark:border-white/15 dark:bg-zinc-900" />
              <FilterBuilderOperator className="min-h-10 w-full min-w-0 rounded-lg border border-zinc-950/15 bg-white px-2 dark:border-white/15 dark:bg-zinc-900" />
              <FilterBuilderValue className="col-span-2 row-start-2 min-h-10 w-full min-w-0 rounded-lg border border-zinc-950/15 bg-white px-2 sm:col-span-1 sm:col-start-3 sm:row-start-1 dark:border-white/15 dark:bg-zinc-900" />
              <FilterBuilderRemove
                aria-label="Remove condition"
                className="col-start-3 row-start-1 grid size-10 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 sm:col-start-4 dark:text-zinc-300 dark:hover:bg-zinc-700"
              >
                <XMarkIcon className="size-4" />
              </FilterBuilderRemove>
            </FilterBuilderCondition>
          );
        }}
      </FilterBuilderItems>
      <div className="flex flex-wrap gap-2">
        <FilterBuilderAddCondition className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 font-medium text-teal-800 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950">
          <PlusIcon className="size-4" />
          Condition
        </FilterBuilderAddCondition>
        <FilterBuilderAddGroup className="inline-flex min-h-10 items-center gap-1 rounded-lg px-2 font-medium text-teal-800 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-teal-950">
          <PlusIcon className="size-4" />
          Group
        </FilterBuilderAddGroup>
      </div>
    </FilterBuilderGroup>
  );
}

export function Example() {
  const [filter, setFilter] = useState(starting);
  const shown = tasks.filter((task) =>
    matchesFilter(filter, (condition) => passes(task, condition)),
  );

  return (
    <div className="grid w-full max-w-xl gap-3 text-base text-zinc-900 sm:text-sm dark:text-zinc-100">
      <FilterBuilder fields={fields} value={filter} onChange={setFilter}>
        <Group />
      </FilterBuilder>
      <Status className="text-zinc-600 dark:text-zinc-400">
        {shown.length} of {tasks.length} tasks
      </Status>
      <ul className="grid gap-1">
        {shown.map((task) => (
          <li
            key={task.title}
            className="flex flex-wrap justify-between gap-x-4 rounded-lg border border-zinc-950/10 px-3 py-2 dark:border-white/10"
          >
            <span className="font-medium">{task.title}</span>
            <span className="text-zinc-600 dark:text-zinc-400">
              {task.owner || "No owner"}, due in {task.days} {task.days === 1 ? "day" : "days"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
