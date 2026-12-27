import { useState } from "react";
import {
  MonthPicker,
  Label,
  MonthPickerTrigger,
  MonthPickerPopover,
  MonthPickerPrevious,
  MonthPickerHeader,
  MonthPickerNext,
  MonthPickerGrid,
  Meter,
  Status,
} from "@comp0/react";
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/16/solid";

const transfer = [64, 82, 71, 110, 93, 124, 146, 132, 98, 111, 168, 155];
const allowance = 200;

export function Example() {
  const [month, setMonth] = useState("2026-07");
  const used = transfer[Number(month.slice(5)) - 1]!;
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-5 rounded-2xl border border-zinc-200 p-4 text-sm shadow-sm sm:p-5 dark:border-zinc-800">
      <MonthPicker
        as="div"
        className="grid gap-2"
        value={month}
        onChange={setMonth}
        min="2026-01"
        max="2026-12"
        locale="en-US"
      >
        <Label className="font-medium">Usage period</Label>
        <div className="relative flex items-center">
          <CalendarIcon
            className="pointer-events-none absolute start-3 size-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
          <MonthPickerTrigger className="min-h-10 w-full rounded-lg border border-zinc-200 bg-white px-10 py-2 text-start font-medium shadow-xs outline-offset-2 hover:bg-zinc-50 focus-visible:outline-2 data-open:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800" />
          <ChevronDownIcon
            className="pointer-events-none absolute end-3 size-4 text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          />
        </div>
        <MonthPickerPopover
          placement="bottom"
          offset={6}
          className="w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-2 text-sm text-zinc-950 shadow-lg sm:p-3 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        >
          <div className="mb-1 flex items-center justify-between gap-2">
            <MonthPickerPrevious className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
              <ChevronLeftIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
            </MonthPickerPrevious>
            <MonthPickerHeader className="text-center font-semibold tabular-nums" />
            <MonthPickerNext className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
              <ChevronRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
            </MonthPickerNext>
          </div>
          <MonthPickerGrid className="w-full table-fixed border-separate border-spacing-1 [&_td]:p-0 [&_button]:min-h-10 [&_button]:w-full [&_button]:rounded-lg [&_button]:px-1 [&_button]:py-2 [&_button]:wrap-anywhere [&_button]:outline-offset-1 [&_button]:hover:bg-zinc-100 [&_button]:focus-visible:outline-2 [&_button]:disabled:opacity-40 [&_button[data-current]]:underline [&_button[data-current]]:underline-offset-4 [&_button[data-selected]]:bg-zinc-900 [&_button[data-selected]]:font-medium [&_button[data-selected]]:text-white [&_button[data-selected]:hover]:bg-zinc-900 dark:[&_button]:hover:bg-zinc-800 dark:[&_button[data-selected]]:bg-zinc-100 dark:[&_button[data-selected]]:text-zinc-950 dark:[&_button[data-selected]:hover]:bg-zinc-100 forced-colors:[&_button[data-selected]]:bg-[Highlight] forced-colors:[&_button[data-selected]]:text-[HighlightText] forced-colors:[&_button[data-selected]]:forced-color-adjust-none forced-colors:[&_button[data-selected]:hover]:bg-[Highlight]" />
        </MonthPickerPopover>
      </MonthPicker>
      <div className="grid gap-2">
        <p className="flex flex-wrap items-baseline justify-between gap-1">
          <span>Data transfer</span>
          <span className="tabular-nums">
            <strong className="font-semibold">{used} GB</strong> / {allowance} GB
          </span>
        </p>
        <Meter
          value={used}
          max={allowance}
          aria-label="Data transfer"
          aria-valuetext={used + " GB of " + allowance + " GB"}
          className="h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
        >
          <span className="block h-full w-[calc(var(--comp0-meter-value)*100%)] rounded-full bg-teal-700 transition-[width] motion-reduce:transition-none dark:bg-teal-400" />
        </Meter>
        <Status className="text-xs text-zinc-600 tabular-nums dark:text-zinc-400">
          {allowance - used} GB remaining
        </Status>
      </div>
    </div>
  );
}
