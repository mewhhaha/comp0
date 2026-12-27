import { useState } from "react";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareMedia,
  MediaComparePlay,
  MediaCompareScrubber,
  MediaCompareSurface,
  MediaCompareSwitch,
  MediaCompareVersion,
  type MediaCompareMode,
} from "@comp0/react";
import { PauseIcon, PlayIcon } from "@heroicons/react/16/solid";
import { CompareGrip } from "../compare-grip.js";
import { CompareModes } from "../compare-modes.js";

const modes = ["wipe", "onion-skin", "side-by-side", "switch"] as const;
const hints: Record<MediaCompareMode, string> = {
  wipe: "You hear the rough mix up to the handle and the master after it.",
  "onion-skin": "Drag right to crossfade from the rough mix to the master.",
  "side-by-side": "Both waves show. The button picks the one you hear.",
  difference: "",
  switch: "One mix at a time. Switch while it plays; your place is kept.",
};

// Each bar shows the relative RMS level of one of 64 equal parts of the clip.
const rough = [
  72, 42, 31, 40, 54, 53, 62, 45, 100, 63, 40, 45, 49, 57, 68, 45, 67, 45, 29, 47, 50, 56, 63, 56,
  72, 43, 30, 41, 49, 45, 55, 51, 73, 42, 30, 47, 52, 59, 60, 59, 83, 48, 30, 42, 50, 50, 51, 52,
  67, 44, 36, 49, 51, 61, 57, 60, 79, 46, 32, 43, 47, 34, 23, 6,
];
const master = [
  82, 46, 38, 43, 59, 54, 65, 49, 100, 59, 44, 44, 53, 57, 68, 49, 78, 51, 33, 46, 59, 58, 64, 58,
  86, 49, 39, 43, 57, 51, 64, 48, 91, 52, 35, 46, 62, 62, 61, 54, 91, 56, 38, 40, 56, 54, 57, 49,
  84, 53, 41, 47, 60, 64, 59, 50, 90, 54, 39, 42, 49, 40, 28, 10,
];

function Wave({ levels, className }: { levels: number[]; className: string }) {
  return (
    <div aria-hidden="true" className={"flex h-28 items-center gap-px sm:gap-0.5 " + className}>
      {levels.map((level, index) => (
        <span
          key={index}
          className="flex-1 rounded-full bg-current"
          style={{ height: level + "%" }}
        />
      ))}
    </div>
  );
}

export function Example() {
  const [mode, setMode] = useState<MediaCompareMode>("wipe");

  return (
    <MediaCompare as="div" mode={mode} className="grid w-full max-w-2xl gap-3 text-sm">
      <CompareModes modes={modes} value={mode} onChange={setMode} />
      <div className="rounded-xl bg-zinc-100 px-4 py-3 dark:bg-zinc-900">
        <MediaCompareSurface className="group relative data-[mode=side-by-side]:grid data-[mode=side-by-side]:gap-3">
          <MediaCompareVersion value="before">
            <Wave levels={rough} className="text-amber-600 dark:text-amber-400" />
            <MediaCompareMedia
              as="audio"
              src="/media/audio/tidepool-rough.mp3"
              aria-label="Tidepool, rough mix"
              preload="auto"
            >
              <track kind="captions" src="/audio/tidepool.vtt" srcLang="en" label="English" />
            </MediaCompareMedia>
          </MediaCompareVersion>
          <MediaCompareVersion value="after">
            <Wave levels={master} className="text-teal-700 dark:text-teal-300" />
            <MediaCompareMedia
              as="audio"
              src="/media/audio/tidepool.mp3"
              aria-label="Tidepool, master"
              preload="auto"
            >
              <track kind="captions" src="/audio/tidepool.vtt" srcLang="en" label="English" />
            </MediaCompareMedia>
          </MediaCompareVersion>
          <MediaCompareHandle
            aria-label="Compare rough mix and master"
            className="group/handle absolute inset-y-0 left-(--comp0-media-compare-position) grid w-11 -translate-x-1/2 cursor-ew-resize place-items-center outline-none"
          >
            <CompareGrip />
          </MediaCompareHandle>
        </MediaCompareSurface>
        <MediaCompareScrubber
          aria-label="Position in Tidepool"
          step={0.1}
          className="mt-2 h-8 w-full accent-zinc-900 dark:accent-white"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <MediaComparePlay className="group/play grid size-11 shrink-0 place-items-center rounded-full bg-zinc-900 text-white outline-offset-2 hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-teal-300">
          <PlayIcon className="size-5 group-data-playing/play:hidden" />
          <PauseIcon className="hidden size-5 group-data-playing/play:block" />
        </MediaComparePlay>
        <MediaCompareSwitch className="min-h-10 rounded-lg border border-zinc-300 px-4 font-medium outline-offset-2 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-50 data-selected:border-teal-700 data-selected:bg-teal-700 data-selected:text-white disabled:data-selected:border-zinc-300 disabled:data-selected:bg-transparent disabled:data-selected:text-inherit dark:border-zinc-700 dark:hover:bg-zinc-800 dark:focus-visible:outline-teal-300">
          Hear the master
        </MediaCompareSwitch>
        <p className="flex gap-3">
          <span className="font-medium text-amber-800 dark:text-amber-300">Rough mix</span>
          <span className="font-medium text-teal-800 dark:text-teal-300">Master</span>
        </p>
      </div>
      <p className="text-zinc-600 dark:text-zinc-300">{hints[mode]}</p>
    </MediaCompare>
  );
}
