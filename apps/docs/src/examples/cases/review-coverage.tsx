import { useState } from "react";
import { CheckIcon, CpuChipIcon } from "@heroicons/react/16/solid";
import {
  Button,
  Meter,
  reviewCoverage,
  ReviewCoverage,
  ReviewCoverageJump,
  ReviewCoverageMedia,
  ReviewCoverageNext,
  ReviewCoverageSection,
  Status,
  type ReviewCoverageState,
  type ReviewCoverageValue,
} from "@comp0/react";

type Part = "route" | "refunds" | "safety" | "music";

const titles: Record<Part, string> = {
  route: "Route",
  refunds: "Refunds",
  safety: "Safety on board",
  music: "Boarding music",
};
const parts = Object.keys(titles) as Part[];

const words: Record<ReviewCoverageState, string> = {
  unseen: "Not seen",
  changed: "Changed since you looked",
  partial: "Partly seen",
  seen: "Seen",
};

const route = [
  "We cast off from the old harbour at six and follow the coast north, close enough to hear the birds on the cliffs.",
  "After half an hour the lighthouse comes into view. The captain slows down here, so there is time for pictures from both sides of the boat.",
  "We turn at the lighthouse and sail home with the last light behind us. Expect to be back at the quay by eight.",
];
const refunds = [
  "Cancel up to 14 days before departure and we return the full price. After that we offer another date.",
  "Cancel up to 30 days before departure and we return half the price. After that nothing is returned.",
];
const safety =
  "There is a life jacket under every seat. Children under twelve wear theirs for the whole trip, and the crew shows everyone how before we leave the quay.";

export function Example() {
  const [seen, setSeen] = useState<ReviewCoverageValue<Part>>({});
  const [draft, setDraft] = useState(1);
  const revisions = { route: "1", refunds: String(draft), safety: "1", music: "1" };
  const { fraction, parts: coverage } = reviewCoverage(seen, revisions);
  const percent = Math.floor(fraction * 100);

  return (
    <ReviewCoverage
      as="div"
      revisions={revisions}
      value={seen}
      onChange={setSeen}
      machineChecked={["refunds", "safety"]}
      className="grid w-full max-w-2xl gap-4 text-base text-zinc-700 sm:text-sm dark:text-zinc-300"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Meter
          aria-label="Seen by you"
          value={percent}
          max={100}
          className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
        >
          <span className="block h-full w-[calc(var(--comp0-meter-value)*100%)] rounded-full bg-teal-700 transition-[width] motion-reduce:transition-none dark:bg-teal-400" />
        </Meter>
        <span className="tabular-nums">{percent}% seen by you</span>
        <ReviewCoverageNext className="min-h-10 rounded-lg border border-zinc-950/15 bg-white px-3 font-medium text-zinc-950 shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 disabled:opacity-50 aria-disabled:opacity-50 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
          Next unseen
        </ReviewCoverageNext>
      </div>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {parts.map((part) => (
          <li key={part} className="grid">
            <ReviewCoverageJump
              value={part}
              className="group grid content-start gap-1 rounded-xl border border-zinc-950/10 bg-white p-3 text-left outline-offset-2 outline-teal-600 hover:bg-zinc-50 focus-visible:outline-2 data-[coverage=changed]:border-amber-500 dark:border-white/10 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              <span className="mb-1 h-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                <span className="block h-full w-[calc(var(--comp0-review-coverage)*100%)] bg-teal-700 dark:bg-teal-400" />
              </span>
              <b className="font-semibold text-zinc-950 dark:text-white">{titles[part]}</b>
              <span className="group-data-[coverage=changed]:text-amber-800 dark:group-data-[coverage=changed]:text-amber-300">
                {words[coverage[part].state]}
              </span>
              <span className="hidden items-center gap-1 text-zinc-600 group-data-machine-checked:flex dark:text-zinc-400">
                <CpuChipIcon className="size-4 shrink-0" />
                AI checked
              </span>
            </ReviewCoverageJump>
          </li>
        ))}
      </ul>
      <section
        aria-label="Tour page draft"
        // Lets the arrow keys scroll the page in every browser.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="relative h-72 overflow-y-auto rounded-2xl border border-zinc-950/10 bg-white px-5 outline-offset-2 outline-zinc-500 focus-visible:outline-2 dark:border-white/10 dark:bg-zinc-900"
      >
        <ReviewCoverageSection
          value="route"
          aria-label={titles.route}
          className="grid gap-3 py-5 text-base/7 outline-none"
        >
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Route</h3>
          {route.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </ReviewCoverageSection>
        <ReviewCoverageSection
          value="refunds"
          aria-label={titles.refunds}
          className="grid gap-3 border-t border-zinc-950/10 py-5 text-base/7 outline-none dark:border-white/10"
        >
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Refunds</h3>
          <p>{refunds[(draft - 1) % refunds.length]}</p>
          <Button
            onClick={() => setDraft((count) => count + 1)}
            className="min-h-10 justify-self-start rounded-lg border border-zinc-950/15 px-3 text-sm font-medium text-zinc-950 outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 dark:border-white/15 dark:text-white dark:hover:bg-zinc-800"
          >
            Let the AI rewrite this
          </Button>
        </ReviewCoverageSection>
        <ReviewCoverageSection
          value="safety"
          aria-label={titles.safety}
          className="grid gap-3 border-t border-zinc-950/10 py-5 text-base/7 outline-none dark:border-white/10"
        >
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Safety on board</h3>
          <p>{safety}</p>
        </ReviewCoverageSection>
        <div className="grid gap-3 border-t border-zinc-950/10 py-5 text-base/7 dark:border-white/10">
          <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">Boarding music</h3>
          <p>Calm instrumental music, played at the quay. Only what you play counts.</p>
          <ReviewCoverageMedia
            as="audio"
            value="music"
            aria-label={titles.music}
            src="/media/audio/tidepool.mp3"
            preload="auto"
            className="w-full"
          >
            <track kind="captions" src="/audio/tidepool.vtt" srcLang="en" label="English" />
          </ReviewCoverageMedia>
          <Button
            onClick={() => setSeen({ ...seen, music: { revision: "1", seen: [[0, 1]] } })}
            className="min-h-10 justify-self-start rounded-lg border border-zinc-950/15 px-3 text-sm font-medium text-zinc-950 outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 dark:border-white/15 dark:text-white dark:hover:bg-zinc-800"
          >
            I know this track
          </Button>
        </div>
      </section>
      <Status className="flex items-center gap-1.5">
        {fraction === 1 && <CheckIcon className="size-4 text-teal-700 dark:text-teal-400" />}
        {fraction === 1
          ? "You have seen everything as it is now."
          : "Scroll the page. A part counts once it has stayed in view for a second."}
      </Status>
    </ReviewCoverage>
  );
}
