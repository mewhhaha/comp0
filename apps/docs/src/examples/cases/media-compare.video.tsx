import { useState } from "react";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareMedia,
  MediaComparePlay,
  MediaCompareScrubber,
  MediaCompareSurface,
  MediaCompareVersion,
  type MediaCompareMode,
} from "@comp0/react";
import { PauseIcon, PlayIcon } from "@heroicons/react/16/solid";
import { CompareGrip, CompareTag } from "../compare-grip.js";
import { CompareModes } from "../compare-modes.js";

const modes = ["wipe", "onion-skin", "side-by-side", "difference"] as const;

export function Example() {
  const [mode, setMode] = useState<MediaCompareMode>("wipe");

  return (
    <MediaCompare as="div" mode={mode} className="grid w-full max-w-2xl gap-3 text-sm">
      <CompareModes modes={modes} value={mode} onChange={setMode} />
      <MediaCompareSurface className="group relative overflow-hidden rounded-xl data-[mode=side-by-side]:grid data-[mode=side-by-side]:grid-cols-2 data-[mode=side-by-side]:gap-1">
        <MediaCompareVersion value="before" className="relative">
          {/* A flat log look, as the camera records it. */}
          <MediaCompareMedia
            src="/media/video-review-demo.webm"
            poster="/video-review-demo.webp"
            aria-label="Harbour film, ungraded"
            preload="auto"
            muted
            playsInline
            className="block aspect-video w-full brightness-110 contrast-60 saturate-40"
          />
          <CompareTag side="before">Ungraded</CompareTag>
        </MediaCompareVersion>
        <MediaCompareVersion value="after" className="relative">
          <MediaCompareMedia
            src="/media/video-review-demo.webm"
            poster="/video-review-demo.webp"
            aria-label="Harbour film, graded"
            preload="auto"
            muted
            playsInline
            className="block aspect-video w-full"
          />
          <CompareTag side="after">Graded</CompareTag>
        </MediaCompareVersion>
        <MediaCompareHandle
          aria-label="Compare ungraded and graded"
          className="group/handle absolute inset-y-0 left-(--comp0-media-compare-position) grid w-11 -translate-x-1/2 cursor-ew-resize place-items-center outline-none"
        >
          <CompareGrip />
        </MediaCompareHandle>
      </MediaCompareSurface>
      <div className="flex items-center gap-3">
        <MediaComparePlay className="group/play grid size-10 shrink-0 place-items-center rounded-full bg-zinc-900 text-white outline-offset-2 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-teal-300">
          <PlayIcon className="size-5 group-data-playing/play:hidden" />
          <PauseIcon className="hidden size-5 group-data-playing/play:block" />
        </MediaComparePlay>
        <MediaCompareScrubber
          aria-label="Film position"
          className="h-10 min-w-0 flex-1 accent-teal-700 dark:accent-teal-300"
        />
      </div>
      <p className="text-zinc-600 dark:text-zinc-300">
        Both versions stay on the same frame while you play, seek and drag.
      </p>
    </MediaCompare>
  );
}
