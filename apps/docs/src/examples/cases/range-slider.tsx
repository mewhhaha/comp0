import { useState } from "react";
import { RangeSlider, RangeSliderThumb, RangeSliderTrack } from "@comp0/react";

export function Example() {
  const [value, setValue] = useState<[number, number]>([20, 60]);

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-base font-medium text-zinc-900 sm:text-sm dark:text-zinc-100">
          Price range
        </p>
        <p className="rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium tabular-nums dark:bg-zinc-800">
          ${value[0]} – ${value[1]}
        </p>
      </div>
      <RangeSlider
        aria-label="Price range"
        className="relative h-6 w-full"
        name="price"
        value={value}
        onChange={setValue}
      >
        <RangeSliderTrack className="absolute top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-zinc-200 dark:bg-zinc-700">
          <div
            className="absolute inset-y-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
            style={{
              left: "calc(var(--comp0-range-slider-start) * 100%)",
              width:
                "calc((var(--comp0-range-slider-end) - var(--comp0-range-slider-start)) * 100%)",
            }}
          />
        </RangeSliderTrack>
        <RangeSliderThumb
          aria-label="Minimum price"
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-900 bg-white shadow-sm outline-zinc-900 focus-visible:outline-2 data-dragging:border-zinc-900 dark:border-zinc-100 dark:bg-zinc-900 dark:outline-zinc-100 dark:data-dragging:border-zinc-100"
          style={{ left: "calc(var(--comp0-range-slider-start) * 100%)" }}
          thumb="start"
        />
        <RangeSliderThumb
          aria-label="Maximum price"
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-900 bg-white shadow-sm outline-zinc-900 focus-visible:outline-2 data-dragging:border-zinc-900 dark:border-zinc-100 dark:bg-zinc-900 dark:outline-zinc-100 dark:data-dragging:border-zinc-100"
          style={{ left: "calc(var(--comp0-range-slider-end) * 100%)" }}
          thumb="end"
        />
      </RangeSlider>
    </div>
  );
}
