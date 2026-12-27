import { useState } from "react";
import {
  WeekPicker,
  Label,
  WeekPickerTrigger,
  WeekPickerPopover,
  WeekPickerPrevious,
  WeekPickerHeader,
  WeekPickerNext,
  WeekPickerGrid,
  DescriptionList,
  DescriptionGroup,
  DescriptionTerm,
  DescriptionValue,
  Status,
} from "@comp0/react";
import {
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/16/solid";

import { Portraits } from "../portraits.js";

const shifts = [
  { week: "2026-W51", primary: "Priya", backup: "Maya" },
  { week: "2026-W52", primary: "Maya", backup: "Jon" },
  { week: "2026-W53", primary: "Jon", backup: "Priya" },
  { week: "2027-W01", primary: "Priya", backup: "Aisha" },
  { week: "2027-W02", primary: "Aisha", backup: "Maya" },
];

export function Example() {
  const [week, setWeek] = useState("2026-W53");
  const shift = shifts.find((item) => item.week === week)!;
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-4 rounded-2xl border border-zinc-200 p-4 text-sm shadow-sm sm:p-5 dark:border-zinc-800">
      <WeekPicker
        as="div"
        className="grid gap-2"
        value={week}
        onChange={setWeek}
        min={shifts[0]!.week}
        max={shifts.at(-1)!.week}
        locale="en-US"
      >
        <Label className="flex flex-wrap items-center justify-between gap-2 font-medium">
          Support week
          <Portraits names={[shift.primary, shift.backup]} size={26} />
        </Label>
        <div className="relative flex items-center">
          <CalendarDaysIcon
            className="pointer-events-none absolute start-3 size-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <WeekPickerTrigger className="min-h-10 w-full rounded-lg border border-zinc-200 bg-white px-10 py-2 text-start font-medium shadow-xs outline-offset-2 hover:bg-zinc-50 focus-visible:outline-2 data-open:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800" />
          <ChevronDownIcon
            className="pointer-events-none absolute end-3 size-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
        </div>
        <WeekPickerPopover
          placement="bottom"
          offset={6}
          className="w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-2 text-sm text-zinc-950 shadow-lg sm:p-3 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <WeekPickerPrevious className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
              <ChevronLeftIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
            </WeekPickerPrevious>
            <WeekPickerHeader className="text-center font-semibold tabular-nums" />
            <WeekPickerNext className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
              <ChevronRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
            </WeekPickerNext>
          </div>
          <WeekPickerGrid className="w-full table-fixed border-separate border-spacing-1 [&_td]:p-0 [&_button]:min-h-10 [&_button]:w-full [&_button]:rounded-lg [&_button]:text-left [&_button]:px-3 [&_button]:tabular-nums [&_button]:py-2 [&_button]:wrap-anywhere [&_button]:outline-offset-1 [&_button]:hover:bg-zinc-100 [&_button]:focus-visible:outline-2 [&_button]:disabled:opacity-40 [&_button[data-current]]:underline [&_button[data-current]]:underline-offset-4 [&_button[data-selected]]:bg-zinc-900 [&_button[data-selected]]:font-medium [&_button[data-selected]]:text-white [&_button[data-selected]:hover]:bg-zinc-900 dark:[&_button]:hover:bg-zinc-800 dark:[&_button[data-selected]]:bg-zinc-100 dark:[&_button[data-selected]]:text-zinc-950 dark:[&_button[data-selected]:hover]:bg-zinc-100 forced-colors:[&_button[data-selected]]:bg-[Highlight] forced-colors:[&_button[data-selected]]:text-[HighlightText] forced-colors:[&_button[data-selected]]:forced-color-adjust-none forced-colors:[&_button[data-selected]:hover]:bg-[Highlight]" />
        </WeekPickerPopover>
      </WeekPicker>
      <DescriptionList className="grid grid-cols-2 gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <DescriptionGroup>
          <DescriptionTerm className="text-xs text-zinc-600 dark:text-zinc-400">
            Primary
          </DescriptionTerm>
          <DescriptionValue className="mt-1 font-medium">{shift.primary}</DescriptionValue>
        </DescriptionGroup>
        <DescriptionGroup>
          <DescriptionTerm className="text-xs text-zinc-600 dark:text-zinc-400">
            Backup
          </DescriptionTerm>
          <DescriptionValue className="mt-1 font-medium">{shift.backup}</DescriptionValue>
        </DescriptionGroup>
      </DescriptionList>
      <Status className="sr-only">
        {shift.primary} is on call with {shift.backup} as backup.
      </Status>
    </div>
  );
}
