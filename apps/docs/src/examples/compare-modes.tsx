import { Radio, RadioGroup, type MediaCompareMode } from "@comp0/react";

const labels: Record<MediaCompareMode, string> = {
  wipe: "Slide",
  "onion-skin": "Onion skin",
  "side-by-side": "Side by side",
  difference: "Difference",
  switch: "Switch",
};

type CompareModesProps = {
  modes: readonly MediaCompareMode[];
  value: MediaCompareMode;
  onChange: (mode: MediaCompareMode) => void;
};

/** The row of choices above a comparison. */
export function CompareModes({ modes, value, onChange }: CompareModesProps) {
  return (
    <RadioGroup aria-label="Compare by" value={value} onChange={onChange} className="min-w-0">
      <div className="flex flex-wrap gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
        {modes.map((mode) => (
          <Radio
            key={mode}
            value={mode}
            className="flex min-h-9 grow cursor-pointer items-center justify-center rounded-lg px-3 text-sm font-medium text-zinc-700 outline-offset-2 not-data-checked:hover:text-zinc-950 data-checked:bg-zinc-900 data-checked:text-white data-focus-visible:outline-2 data-focus-visible:outline-teal-700 dark:text-zinc-300 dark:not-data-checked:hover:text-white dark:data-checked:bg-zinc-100 dark:data-checked:text-zinc-950 dark:data-focus-visible:outline-teal-300 forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] forced-colors:data-checked:forced-color-adjust-none"
          >
            {labels[mode]}
          </Radio>
        ))}
      </div>
    </RadioGroup>
  );
}
