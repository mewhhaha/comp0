import {
  YearPicker,
  Label,
  YearPickerTrigger,
  YearPickerPopover,
  YearPickerPrevious,
  YearPickerHeader,
  YearPickerNext,
  YearPickerGrid,
  Description,
} from "@comp0/react";
import {
  CalendarIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "@heroicons/react/16/solid";

export function Example() {
  return (
    <YearPicker
      as="div"
      className="grid w-full max-w-sm grid-cols-1 gap-2 text-sm text-zinc-950 dark:text-zinc-50"
      name="year"
      defaultValue="2026"
      locale="en-US"
    >
      <Label className="font-medium">Graduation year</Label>
      <div className="relative flex items-center">
        <CalendarIcon
          className="pointer-events-none absolute start-3 size-4 text-zinc-500 dark:text-zinc-400"
          aria-hidden="true"
        />
        <YearPickerTrigger className="min-h-10 w-full rounded-lg border border-zinc-200 bg-white px-10 py-2 text-start font-medium shadow-xs outline-offset-2 hover:bg-zinc-50 focus-visible:outline-2 data-open:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800" />
        <ChevronDownIcon
          className="pointer-events-none absolute end-3 size-4 text-zinc-500 dark:text-zinc-400"
          aria-hidden="true"
        />
      </div>
      <Description className="text-sm text-zinc-600 dark:text-zinc-400">
        Browse twelve years at a time.
      </Description>
      <YearPickerPopover
        placement="bottom"
        offset={6}
        className="w-96 max-w-[calc(100vw-2rem)] rounded-xl border border-zinc-200 bg-white p-2 text-sm text-zinc-950 shadow-lg sm:p-3 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
      >
        <div className="mb-1 flex items-center justify-between gap-2">
          <YearPickerPrevious className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
            <ChevronLeftIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
          </YearPickerPrevious>
          <YearPickerHeader className="text-center font-semibold tabular-nums" />
          <YearPickerNext className="grid size-9 shrink-0 place-items-center rounded-lg hover:bg-zinc-100 focus-visible:outline-2 aria-disabled:opacity-40 dark:hover:bg-zinc-800">
            <ChevronRightIcon className="size-4 rtl:rotate-180" aria-hidden="true" />
          </YearPickerNext>
        </div>
        <YearPickerGrid className="w-full table-fixed border-separate border-spacing-1 [&_td]:p-0 [&_button]:min-h-10 [&_button]:w-full [&_button]:rounded-lg [&_button]:px-1 [&_button]:py-2 [&_button]:wrap-anywhere [&_button]:outline-offset-1 [&_button]:hover:bg-zinc-100 [&_button]:focus-visible:outline-2 [&_button]:disabled:opacity-40 [&_button[data-current]]:underline [&_button[data-current]]:underline-offset-4 [&_button[data-selected]]:bg-zinc-900 [&_button[data-selected]]:font-medium [&_button[data-selected]]:text-white [&_button[data-selected]:hover]:bg-zinc-900 dark:[&_button]:hover:bg-zinc-800 dark:[&_button[data-selected]]:bg-zinc-100 dark:[&_button[data-selected]]:text-zinc-950 dark:[&_button[data-selected]:hover]:bg-zinc-100 forced-colors:[&_button[data-selected]]:bg-[Highlight] forced-colors:[&_button[data-selected]]:text-[HighlightText] forced-colors:[&_button[data-selected]]:forced-color-adjust-none forced-colors:[&_button[data-selected]:hover]:bg-[Highlight]" />
      </YearPickerPopover>
    </YearPicker>
  );
}
