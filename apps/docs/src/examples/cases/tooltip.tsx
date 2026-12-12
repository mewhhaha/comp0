import { Tooltip, TooltipArrow, TooltipContent, TooltipTrigger } from "@comp0/react";

export function Example() {
  return (
    <Tooltip>
      <TooltipTrigger className="rounded-lg border border-zinc-950/10 px-3 py-2.5 text-sm text-zinc-800 sm:py-2 dark:border-white/10 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 font-medium shadow-xs">
        Hover or focus
      </TooltipTrigger>
      <TooltipContent
        placement="top"
        offset={6}
        className="w-max translate-y-0 overflow-visible rounded-md border-0 bg-zinc-900 px-2 py-1 text-base text-white opacity-100 transition-[opacity,translate] duration-150 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none sm:text-sm dark:bg-zinc-100 dark:text-zinc-900"
      >
        Helpful context
        <TooltipArrow className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-zinc-900 dark:bg-zinc-100" />
      </TooltipContent>
    </Tooltip>
  );
}
