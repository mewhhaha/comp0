import { useState } from "react";
import { CheckIcon } from "@heroicons/react/16/solid";
import { ListBox, ListBoxOption, ListBoxOptGroup, ListBoxSeparator } from "@comp0/react";

export function Example() {
  const [value, setValue] = useState("mint");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ListBox
        aria-label="Flavor"
        className="rounded-lg border border-zinc-950/10 p-1 dark:border-white/10"
        value={value}
        onChange={setValue}
      >
        <ListBoxOptGroup aria-label="Fresh" className="grid gap-1">
          <ListBoxOption
            className="group flex items-center justify-between cursor-pointer rounded-md px-2 py-2.5 text-base text-zinc-800 data-selected:bg-zinc-100 data-selected:text-zinc-800 focus-visible:bg-zinc-200 data-selected:focus-visible:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-900 sm:py-1.5 sm:text-sm dark:text-zinc-100 dark:data-selected:bg-zinc-800 dark:data-selected:text-zinc-100 dark:focus-visible:bg-zinc-900 dark:data-selected:focus-visible:bg-zinc-900 dark:focus-visible:outline-zinc-100"
            value="mint"
          >
            Mint
            <CheckIcon
              className="invisible size-4 group-data-selected:visible"
              aria-hidden="true"
            />
          </ListBoxOption>
          <ListBoxOption
            className="group flex items-center justify-between cursor-pointer rounded-md px-2 py-2.5 text-base text-zinc-800 data-selected:bg-zinc-100 data-selected:text-zinc-800 focus-visible:bg-zinc-200 data-selected:focus-visible:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-900 sm:py-1.5 sm:text-sm dark:text-zinc-100 dark:data-selected:bg-zinc-800 dark:data-selected:text-zinc-100 dark:focus-visible:bg-zinc-900 dark:data-selected:focus-visible:bg-zinc-900 dark:focus-visible:outline-zinc-100"
            value="basil"
          >
            Basil
            <CheckIcon
              className="invisible size-4 group-data-selected:visible"
              aria-hidden="true"
            />
          </ListBoxOption>
        </ListBoxOptGroup>
        <ListBoxSeparator className="my-1 h-px bg-zinc-950/10 dark:bg-white/10" />
        <ListBoxOptGroup aria-label="Sweet" className="grid gap-1">
          <ListBoxOption
            className="group flex items-center justify-between cursor-pointer rounded-md px-2 py-2.5 text-base text-zinc-800 data-selected:bg-zinc-100 data-selected:text-zinc-800 focus-visible:bg-zinc-200 data-selected:focus-visible:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-900 sm:py-1.5 sm:text-sm dark:text-zinc-100 dark:data-selected:bg-zinc-800 dark:data-selected:text-zinc-100 dark:focus-visible:bg-zinc-900 dark:data-selected:focus-visible:bg-zinc-900 dark:focus-visible:outline-zinc-100"
            value="plum"
          >
            Plum
            <CheckIcon
              className="invisible size-4 group-data-selected:visible"
              aria-hidden="true"
            />
          </ListBoxOption>
        </ListBoxOptGroup>
      </ListBox>
      <p className="text-base text-zinc-600 sm:text-sm dark:text-zinc-400">Selected: {value}</p>
    </div>
  );
}
