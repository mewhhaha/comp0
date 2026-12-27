import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/16/solid";

type CompareTagProps = { side: "before" | "after"; children: string };

/** Names a version in its corner. It is cut, faded and hidden along with the version. */
export function CompareTag({ side, children }: CompareTagProps) {
  return (
    <span
      data-side={side}
      className="pointer-events-none absolute top-2 rounded-md bg-zinc-950/80 px-2 py-0.5 text-xs font-medium text-white group-data-[mode=difference]:hidden data-[side=after]:right-2 data-[side=before]:left-2"
    >
      {children}
    </span>
  );
}

/** The line on the seam and the knob on it. An onion skin has no seam, so only the knob shows. */
export function CompareGrip() {
  return (
    <>
      <span className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.25)] group-data-[mode=onion-skin]:hidden" />
      <span className="relative flex h-9 w-11 items-center justify-center rounded-full bg-white text-zinc-900 shadow-lg ring-1 ring-black/20 group-focus-visible/handle:outline-3 group-focus-visible/handle:outline-offset-2 group-focus-visible/handle:outline-teal-500">
        <ChevronLeftIcon className="size-4" />
        <ChevronRightIcon className="size-4" />
      </span>
    </>
  );
}
