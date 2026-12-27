import { CubeIcon, MapIcon, PhotoIcon, PlayCircleIcon } from "@heroicons/react/24/outline";

const levels = [25, 45, 70, 38, 67, 94, 55, 37, 46, 26, 62, 70, 48, 30, 55, 85, 40, 65, 36, 27];

function Shape({ slug }: { slug: string }) {
  const family = slug.split(".")[0]!;
  if (slug.endsWith("audio-review")) {
    return (
      <div className="grid w-full max-w-xl gap-6 rounded-2xl border p-5">
        <div className="h-4 w-28 rounded bg-current" />
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((key) => (
            <div key={key} className="aspect-[4/5] rounded-lg bg-current" />
          ))}
        </div>
        <div className="flex h-16 items-center gap-1">
          <div className="mr-3 size-10 rounded-full bg-current" />
          {[...levels, ...levels].map((level, i) => (
            <div
              key={i}
              style={{ height: level + "%" }}
              className="flex-1 rounded-full bg-current"
            />
          ))}
        </div>
        <div className="h-3 w-4/5 rounded bg-current" />
        <div className="h-4 w-28 rounded bg-current" />
        <div className="h-10 rounded-md border-2" />
        <div className="h-10 rounded-md bg-current sm:hidden" />
        <Rows count={2} />
      </div>
    );
  }
  if (
    [
      "animation-viewer",
      "video-review",
      "image-review",
      "media-compare",
      "map",
      "model-review",
      "carousel",
      "comparison",
    ].includes(family)
  ) {
    const video = family === "video-review";
    const animation = family === "animation-viewer";
    let Icon = PhotoIcon;
    if (family === "map") Icon = MapIcon;
    if (video) Icon = PlayCircleIcon;
    if (family === "model-review" || animation) Icon = CubeIcon;
    return (
      <div
        className="grid w-full max-w-2xl gap-4 data-wide:max-w-full"
        data-wide={family === "model-review" || animation || undefined}
      >
        <div className="grid aspect-[8/5] place-items-center rounded-xl bg-current">
          <Icon className="size-14 text-white dark:text-zinc-900" />
        </div>
        {animation && (
          <div className="flex items-center gap-3">
            <PlayCircleIcon className="size-10" />
            <div className="h-2 flex-1 rounded-full bg-current" />
          </div>
        )}
        {video && (
          <div className="flex gap-1">
            {levels.slice(0, 8).map((_, i) => (
              <div key={i} className="aspect-square flex-1 rounded bg-current" />
            ))}
          </div>
        )}
        <Rows count={["image-review", "media-compare"].includes(family) ? 1 : 3} />
      </div>
    );
  }
  if (family === "pie-chart") return <div className="size-44 rounded-full border-[36px]" />;
  if (family.endsWith("-chart") || family === "histogram") {
    return (
      <div className="flex h-56 w-full items-end gap-2 border-b pb-2">
        {levels.slice(0, 12).map((level, i) => (
          <div key={i} className="flex-1 rounded-t bg-current" style={{ height: level + "%" }} />
        ))}
      </div>
    );
  }
  if (family.endsWith("slider") || family === "progress-bar" || family === "meter") {
    return (
      <div className="flex h-2 w-full max-w-xs items-center rounded-full bg-current pl-[40%]">
        <div className="size-5 rounded-full bg-current" />
      </div>
    );
  }
  if (
    family.endsWith("-field") ||
    /picker|input|select|combobox|autocomplete|text-area|composer/.test(family)
  ) {
    return (
      <div className="grid w-full max-w-xs gap-2">
        <div className="h-3 w-24 rounded bg-current" />
        <div className="h-10 rounded-lg border-2" />
      </div>
    );
  }
  if (family === "avatar")
    return (
      <div className="flex -space-x-2">
        {[1, 2, 3].map((key) => (
          <div
            key={key}
            className="size-10 rounded-full bg-current ring-2 ring-white dark:ring-zinc-950"
          />
        ))}
      </div>
    );
  if (/description-list|table|tree-grid|grid-list|inventory|calendar/.test(family)) {
    return (
      <div className="grid w-full grid-cols-3 gap-5 rounded-xl border p-4">
        {Array.from({ length: 13 }, (_, i) => (
          <div key={i} className="h-4 rounded-md bg-current first:col-span-3" />
        ))}
      </div>
    );
  }
  if (
    /message|review|tabs|accordion|list|feed|tree|timeline|connect|code-editor|panel|radio|response/.test(
      family,
    )
  )
    return <Rows count={3} />;
  return <div className="h-10 w-28 rounded-lg bg-current" />;
}

function Rows({ count }: { count: number }) {
  return (
    <div className="grid w-full max-w-md gap-4">
      {[80, 60, 70].slice(0, count).map((width) => (
        <div key={width} className="flex items-center gap-3">
          <div className="size-8 shrink-0 rounded-full bg-current" />
          <div className="h-3 rounded bg-current" style={{ width: width + "%" }} />
        </div>
      ))}
    </div>
  );
}

export function ExampleSkeleton({ slug }: { slug: string }) {
  return (
    <div className="docs-skeleton w-full">
      <output className="sr-only">Loading example…</output>
      <div
        aria-hidden="true"
        className="grid justify-items-center text-zinc-200 dark:text-zinc-800"
      >
        <Shape slug={slug} />
      </div>
    </div>
  );
}
