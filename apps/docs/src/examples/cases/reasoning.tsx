import { useEffect, useState } from "react";
import { ChevronDownIcon, SparklesIcon } from "@heroicons/react/16/solid";
import { Reasoning, ReasoningContent, ReasoningSummary } from "@comp0/react";

const steps = [
  "Read the three train timetables for Saturday.",
  "Dropped the two that miss the ferry.",
  "Compared the rest by price, then by changes.",
];

export function Example() {
  const [seconds, setSeconds] = useState(0);
  const thinking = seconds < 3;

  useEffect(() => {
    if (!thinking) return;
    const timer = setTimeout(() => setSeconds((current) => current + 1), 1000);
    return () => clearTimeout(timer);
  }, [thinking, seconds]);

  return (
    <div className="grid w-full max-w-md gap-3">
      <Reasoning
        busy={thinking}
        className="group rounded-2xl border border-zinc-950/10 text-base sm:text-sm dark:border-white/15"
      >
        <ReasoningSummary className="flex cursor-pointer list-none items-center gap-2 rounded-2xl px-4 py-3 font-medium text-zinc-900 outline-zinc-500 focus-visible:outline-2 dark:text-zinc-100 [&::-webkit-details-marker]:hidden">
          <SparklesIcon className="size-4 text-teal-700 motion-safe:group-data-busy:animate-pulse dark:text-teal-400" />
          {thinking ? "Thinking…" : "Thought for 3 seconds"}
          <ChevronDownIcon className="ml-auto size-4 text-zinc-500 transition-transform group-open:rotate-180" />
        </ReasoningSummary>
        <ReasoningContent className="px-4 pb-4 text-zinc-600 dark:text-zinc-400">
          <ol className="ml-2 grid gap-2 border-l-2 border-zinc-950/10 pl-4 dark:border-white/15">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </ReasoningContent>
      </Reasoning>
      {!thinking && (
        <p className="px-4 text-base text-zinc-900 sm:text-sm dark:text-zinc-100">
          Take the 08:15. It is the cheapest train that still meets the noon ferry.
        </p>
      )}
    </div>
  );
}
