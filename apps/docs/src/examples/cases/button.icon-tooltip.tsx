import { Fragment, useState } from "react";
import { Button, Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "@comp0/react";

export function Example() {
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex flex-col items-center gap-2">
      <Tooltip>
        <TooltipTrigger as={Fragment}>
          <Button
            aria-label="Save draft"
            className="select-none rounded-full p-2.5 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 outline-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 dark:outline-zinc-300 font-medium shadow-xs"
            onClick={() => setSaved(true)}
          >
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.75"
            >
              <path d="M5 4h11l3 3v13H5V4Zm3 0v6h8V4M8 20v-6h8v6" />
            </svg>
          </Button>
        </TooltipTrigger>
        <TooltipContent
          placement="top"
          offset={6}
          className="w-max translate-y-0 overflow-visible rounded-lg border-0 bg-zinc-900 px-2 py-1 text-sm text-white opacity-100 shadow-lg transition-[opacity,translate] duration-150 starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none dark:bg-zinc-100 dark:text-zinc-900"
        >
          Save draft
          <TooltipArrow className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-zinc-900 dark:bg-zinc-100" />
        </TooltipContent>
      </Tooltip>
      <output className="empty:sr-only text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {saved ? "Draft saved." : ""}
      </output>
    </div>
  );
}
