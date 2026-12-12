import { useState } from "react";
import { Label, Slider } from "@comp0/react";

export function Example() {
  const [value, setValue] = useState(40);

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-sm font-medium text-zinc-900 dark:text-zinc-100" htmlFor="volume">
          Volume
        </Label>
        <p className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium tabular-nums dark:bg-zinc-800">
          {value}%
        </p>
      </div>
      <Slider
        aria-label="Volume"
        className="h-6 w-full cursor-pointer accent-zinc-900 dark:accent-zinc-100"
        id="volume"
        name="volume"
        value={value}
        onChange={setValue}
      />
    </div>
  );
}
