import { useState } from "react";
import { CheckIcon } from "@heroicons/react/16/solid";
import { Button, GridList, GridListItem } from "@comp0/react";

export function Example() {
  const [selected, setSelected] = useState("report.pdf");

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <GridList
        aria-label="Files"
        className="rounded-lg border border-zinc-950/10 p-1 dark:border-white/10"
        value={selected}
        onChange={setSelected}
      >
        {["report.pdf", "photos.zip"].map((name) => (
          <GridListItem
            key={name}
            value={name}
            textValue={name}
            className="group cursor-pointer rounded-md px-2 py-1.5 outline-zinc-900 focus-visible:outline-2 data-selected:bg-zinc-100 dark:outline-zinc-100 dark:data-selected:bg-zinc-800 [&>[role=gridcell]]:flex [&>[role=gridcell]]:items-center [&>[role=gridcell]]:gap-3"
          >
            <span className="min-w-0 flex-1 text-base text-zinc-800 sm:text-sm dark:text-zinc-100">
              {name}
            </span>
            <Button className="rounded-lg border border-zinc-950/10 px-2 py-1 text-sm text-zinc-700 outline-zinc-900 focus-visible:outline-2 dark:border-white/10 dark:text-zinc-200 dark:outline-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium shadow-xs">
              Share
            </Button>
            <CheckIcon
              className="invisible size-4 shrink-0 text-zinc-800 group-data-selected:visible dark:text-zinc-100"
              aria-hidden="true"
            />
          </GridListItem>
        ))}
      </GridList>
      <p className="text-base text-zinc-600 sm:text-sm dark:text-zinc-400">Selected: {selected}</p>
    </div>
  );
}
