import { useState } from "react";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareSurface,
  MediaCompareSwitch,
  MediaCompareVersion,
  type MediaCompareMode,
} from "@comp0/react";
import { CompareGrip, CompareTag } from "../compare-grip.js";
import { CompareModes } from "../compare-modes.js";

const modes = ["wipe", "onion-skin", "side-by-side", "difference", "switch"] as const;
const hints: Record<MediaCompareMode, string> = {
  wipe: "Drag left or right anywhere on the picture.",
  "onion-skin": "Drag right to fade from the draft to the final.",
  "side-by-side": "Look from the draft to the final and back.",
  difference: "Anything that is not black has changed.",
  switch: "Flip back and forth to spot what moves.",
};

export function Example() {
  const [mode, setMode] = useState<MediaCompareMode>("wipe");

  return (
    <MediaCompare as="div" mode={mode} className="grid w-full max-w-2xl gap-3 text-sm">
      <CompareModes modes={modes} value={mode} onChange={setMode} />
      <MediaCompareSurface className="group relative overflow-hidden rounded-xl data-[mode=side-by-side]:grid data-[mode=side-by-side]:grid-cols-2 data-[mode=side-by-side]:gap-1">
        <MediaCompareVersion value="before" className="relative">
          <img
            src="/media-compare-draft.webp"
            alt="Draft poster: a cool, pale sunset, no gulls and a coral button"
            width={1586}
            height={992}
            className="block h-auto w-full"
          />
          <CompareTag side="before">Draft</CompareTag>
        </MediaCompareVersion>
        <MediaCompareVersion value="after" className="relative">
          <img
            src="/image-review-demo.webp"
            alt="Final poster: a warm orange sunset, four gulls and a cream button"
            width={1586}
            height={992}
            className="block h-auto w-full"
          />
          <CompareTag side="after">Final</CompareTag>
        </MediaCompareVersion>
        <MediaCompareHandle
          aria-label="Compare draft and final"
          className="group/handle absolute inset-y-0 left-(--comp0-media-compare-position) grid w-11 -translate-x-1/2 cursor-ew-resize place-items-center outline-none"
        >
          <CompareGrip />
        </MediaCompareHandle>
      </MediaCompareSurface>
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-2">
        <p className="text-zinc-600 dark:text-zinc-300">{hints[mode]}</p>
        {mode === "switch" && (
          <MediaCompareSwitch className="rounded-lg border border-zinc-300 px-4 py-2 font-medium outline-offset-2 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-teal-700 data-selected:border-teal-700 data-selected:bg-teal-700 data-selected:text-white dark:border-zinc-700 dark:hover:bg-zinc-800 dark:focus-visible:outline-teal-300">
            Show final
          </MediaCompareSwitch>
        )}
      </div>
    </MediaCompare>
  );
}
