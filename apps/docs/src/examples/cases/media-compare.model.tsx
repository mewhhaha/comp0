import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  MediaCompare,
  MediaCompareHandle,
  MediaCompareSurface,
  MediaCompareVersion,
  type MediaCompareMode,
} from "@comp0/react";
import { CompareGrip, CompareTag } from "../compare-grip.js";
import { CompareModes } from "../compare-modes.js";
import { buildIsland, scene, type Face, type View } from "../data/lighthouse.js";
import { home, useOrbit } from "../orbit.js";

const modes = ["wipe", "onion-skin", "side-by-side", "difference"] as const;
const first = buildIsland({ stripes: 0x2f7fd6, pines: 2 });
const second = buildIsland({ stripes: 0xff5734, pines: 5 });

type ModelProps = {
  faces: Face[];
  label: string;
  view: View;
  drag: ReturnType<typeof useOrbit>["drag"];
};

function Model({ faces, label, view, drag }: ModelProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  // The draw effect depends on model identity. Rebuilding an unchanged view
  // costs about 13 ms in a consumer without the React Compiler (PERFORMANCE.md).
  const model = useMemo(() => scene(view, faces), [view, faces]);

  useLayoutEffect(() => {
    if (canvas.current) model.draw(canvas.current);
  }, [model]);

  return (
    <canvas
      ref={canvas}
      {...drag}
      // The model keeps its own drags. The handle still slides the comparison.
      onPointerDown={(event) => {
        event.preventDefault();
        drag.onPointerDown?.(event);
      }}
      aria-label={label}
      width={960}
      height={600}
      className="block w-full cursor-grab touch-none bg-linear-to-b from-sky-100 to-teal-50 active:cursor-grabbing dark:from-slate-800 dark:to-cyan-950"
    />
  );
}

export function Example() {
  const [mode, setMode] = useState<MediaCompareMode>("wipe");
  const [view, setView] = useState(home);
  const orbit = useOrbit(view, setView);

  return (
    <MediaCompare as="div" mode={mode} className="grid w-full max-w-2xl gap-3 text-sm">
      <CompareModes modes={modes} value={mode} onChange={setMode} />
      <MediaCompareSurface className="group relative overflow-hidden rounded-xl select-none data-[mode=side-by-side]:grid data-[mode=side-by-side]:grid-cols-2 data-[mode=side-by-side]:gap-1">
        <MediaCompareVersion value="before" className="relative">
          <Model
            faces={first}
            view={view}
            drag={orbit.drag}
            label="First model: a blue striped lighthouse with two pines"
          />
          <CompareTag side="before">First</CompareTag>
        </MediaCompareVersion>
        <MediaCompareVersion value="after" className="relative">
          <Model
            faces={second}
            view={view}
            drag={orbit.drag}
            label="Second model: a red striped lighthouse with five pines"
          />
          <CompareTag side="after">Second</CompareTag>
        </MediaCompareVersion>
        <MediaCompareHandle
          aria-label="Compare first and second model"
          className="group/handle absolute inset-y-0 left-(--comp0-media-compare-position) grid w-11 -translate-x-1/2 cursor-ew-resize place-items-center outline-none"
        >
          <CompareGrip />
        </MediaCompareHandle>
      </MediaCompareSurface>
      {orbit.buttons}
      <p className="text-center text-zinc-600 dark:text-zinc-300">
        Drag a model to turn both. Drag the handle to compare them.
      </p>
    </MediaCompare>
  );
}
