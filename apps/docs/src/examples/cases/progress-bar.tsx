import { useState } from "react";
import { Label, ProgressBar } from "@comp0/react";

export function Example() {
  const [value, setValue] = useState(0.4);

  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="flex items-center justify-between gap-2">
        <Label
          id="upload-progress-label"
          className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
        >
          Uploading photos
        </Label>
        <p className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
          {Math.round(value * 100)}% complete
        </p>
      </div>
      <ProgressBar
        id="upload-progress"
        value={value}
        aria-labelledby="upload-progress-label"
        className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
      >
        <span className="block h-full w-[calc(var(--comp0-progress-value)*100%)] rounded-full bg-zinc-900 motion-safe:transition-[width] dark:bg-zinc-100" />
      </ProgressBar>

      <button
        type="button"
        className="justify-self-start rounded-lg px-4 py-2.5 text-sm bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 sm:py-2 font-medium shadow-xs"
        onClick={() => setValue((current) => Math.min(1, current + 0.2))}
      >
        Advance
      </button>
      <div className="mt-2 grid gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <p className="text-sm font-medium">Preparing download</p>
        <ProgressBar
          aria-label="Preparing download"
          className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        >
          <span className="block h-full w-1/3 animate-pulse rounded-full bg-zinc-900 motion-reduce:animate-none dark:bg-zinc-100" />
        </ProgressBar>
      </div>
    </div>
  );
}
