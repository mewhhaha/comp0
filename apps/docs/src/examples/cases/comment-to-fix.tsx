import { useEffect, useRef, useState } from "react";
import { CheckIcon, SparklesIcon } from "@heroicons/react/16/solid";
import {
  Button,
  Composer,
  ComposerInput,
  ComposerSend,
  Discussion,
  DiscussionComment,
  DiscussionReopen,
  DiscussionReplies,
  DiscussionResolve,
  ImageReview,
  ImageReviewComment,
  ImageReviewMarker,
  ImageReviewSurface,
  MediaCompare,
  MediaCompareHandle,
  MediaCompareSurface,
  MediaCompareVersion,
  Run,
  RunList,
  RunStep,
  RunSummary,
} from "@comp0/react";
import { CompareGrip, CompareTag } from "../compare-grip.js";
import {
  Poster,
  PosterDetail,
  type PosterCrop,
  type PosterLook,
  type PosterLooks,
} from "../fix-poster.js";
import { Portraits } from "../portraits.js";

type Spot = keyof PosterLooks;
type Message = { author: string; text: string };
type Thread = {
  title: string;
  at: { x: number; y: number };
  crop: PosterCrop;
  messages: Message[];
  /** What the model hands in, one version after another. */
  versions: PosterLook[];
  version: number;
  /** The step the model is on, or null when it is not working. */
  step: number | null;
  accepted: boolean;
};

const start: Record<Spot, Thread> = {
  light: {
    title: "Sunset",
    at: { x: 0.68, y: 0.3 },
    crop: { x: 0.55, y: 0, width: 0.45, height: 0.6 },
    messages: [
      { author: "Maya", text: "The sunset feels cold and empty. Warmer, and maybe some gulls?" },
    ],
    versions: ["overdone", "final"],
    version: 0,
    step: null,
    accepted: false,
  },
  button: {
    title: "Button",
    at: { x: 0.27, y: 0.65 },
    crop: { x: 0, y: 0.5, width: 0.42, height: 0.3 },
    messages: [{ author: "Jon", text: "The coral button fights with the sky. Try cream." }],
    versions: ["final"],
    version: 0,
    step: null,
    accepted: false,
  },
};

const spots: Spot[] = ["light", "button"];
const steps = ["Read the comment", "Repaint this spot", "Check that the rest is untouched"];
const stepWords = { complete: "done", running: "in progress", pending: "waiting" };

function lookOf({ versions, version }: Thread): PosterLook {
  return versions[Math.min(version, versions.length) - 1] ?? "draft";
}

function stateOf({ version, step, accepted }: Thread) {
  if (accepted) return "Accepted";
  if (step !== null) return "Working on it";
  return version > 0 ? `Version ${version} to check` : "Open";
}

function stepStatus(index: number, step: number) {
  if (index < step) return "complete";
  return index === step ? "running" : "pending";
}

type FixProps = {
  spot: Spot;
  thread: Thread;
  /** The poster as it is now, with every accepted fix. */
  poster: PosterLooks;
  onUpdate: (change: Partial<Thread>) => void;
};

/** One comment, from the request to the accepted version. */
function Fix({ spot, thread, poster, onUpdate }: FixProps) {
  const card = useRef<HTMLDivElement>(null);
  const { title, crop, messages, version, step, accepted } = thread;
  const working = step !== null;

  // Stands in for the model. Report your own progress here.
  useEffect(() => {
    if (step === null) return;
    const timer = setTimeout(() => {
      if (step + 1 < steps.length) onUpdate({ step: step + 1 });
      else onUpdate({ step: null, version: version + 1 });
    }, 1100);
    return () => clearTimeout(timer);
  }, [step, version, onUpdate]);

  // The button or reply that started the work goes away with it, so the comment takes focus.
  useEffect(() => {
    if (working) card.current?.focus();
  }, [working]);

  function ask(text?: string) {
    onUpdate({ step: 0, messages: text ? [...messages, { author: "You", text }] : messages });
  }

  let summary = "";
  if (working) summary = `${steps[step]}…`;
  else if (version > 0) summary = `Version ${version} is ready`;

  return (
    <Discussion
      ref={card}
      aria-label={`${title}, ${stateOf(thread).toLowerCase()}`}
      resolved={accepted}
      onResolvedChange={(next) => onUpdate({ accepted: next })}
      className="grid gap-4 rounded-2xl border border-zinc-950/10 bg-white p-4 outline-offset-2 outline-teal-600 focus-visible:outline-2 dark:border-white/10 dark:bg-zinc-900"
    >
      <div className="grid">
        {messages.map(({ author, text }, index) => (
          <DiscussionComment key={index} className="mb-3 flex gap-2.5 last-of-type:mb-0">
            <Portraits names={[author]} size={28} />
            <p className="min-w-0 pt-0.5 wrap-anywhere">
              <b className="font-semibold text-zinc-950 dark:text-white">{author}</b> {text}
            </p>
          </DiscussionComment>
        ))}
        <Run
          aria-label="Progress of the fix"
          status={working ? "running" : "complete"}
          className="grid"
        >
          <RunSummary className="mt-4 font-medium text-zinc-950 empty:hidden dark:text-white">
            {summary}
          </RunSummary>
          {working && (
            <RunList className="mt-2 grid gap-1.5">
              {steps.map((label, index) => {
                const status = stepStatus(index, step);
                return (
                  <RunStep
                    key={label}
                    status={status}
                    className="group/step flex items-center gap-2 data-[status=running]:text-zinc-950 dark:data-[status=running]:text-white"
                  >
                    <span className="grid size-4 place-items-center rounded-full border border-zinc-400 group-data-[status=complete]/step:border-teal-700 group-data-[status=complete]/step:bg-teal-700 group-data-[status=running]/step:border-teal-700 motion-safe:group-data-[status=running]/step:animate-pulse dark:border-zinc-500">
                      {status === "complete" && <CheckIcon className="size-3 text-white" />}
                    </span>
                    {label}
                    <span className="sr-only">, {stepWords[status]}</span>
                  </RunStep>
                );
              })}
            </RunList>
          )}
        </Run>
      </div>
      {!working && version === 0 && (
        <Button
          onClick={() => ask()}
          className="flex min-h-10 items-center gap-1.5 justify-self-start rounded-lg bg-zinc-900 px-3 font-medium text-white shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          <SparklesIcon className="size-4" />
          Ask the AI to fix it
        </Button>
      )}
      <DiscussionReplies className="grid gap-4 empty:hidden">
        {!working && version > 0 && (
          <>
            <MediaCompare key={version}>
              <MediaCompareSurface className="group relative overflow-hidden rounded-xl">
                <MediaCompareVersion value="before" className="relative">
                  <PosterDetail crop={crop} looks={{ ...poster, [spot]: "draft" }} />
                  <CompareTag side="before">Before</CompareTag>
                </MediaCompareVersion>
                <MediaCompareVersion value="after" className="relative">
                  <PosterDetail crop={crop} looks={{ ...poster, [spot]: lookOf(thread) }} />
                  <CompareTag side="after">{`Version ${version}`}</CompareTag>
                </MediaCompareVersion>
                <MediaCompareHandle
                  aria-label={`Compare before and version ${version}`}
                  className="group/handle absolute inset-y-0 left-(--comp0-media-compare-position) grid w-11 -translate-x-1/2 cursor-ew-resize place-items-center outline-none"
                >
                  <CompareGrip />
                </MediaCompareHandle>
              </MediaCompareSurface>
            </MediaCompare>
            <Composer onSend={ask} className="flex items-end gap-2">
              <ComposerInput
                aria-label="What should change?"
                placeholder="Not quite? Say why"
                className="min-h-10 min-w-0 flex-1 resize-none rounded-lg border border-zinc-950/15 bg-transparent px-3 py-2 text-base text-zinc-950 outline-zinc-500 field-sizing-content placeholder:text-zinc-500 focus-visible:outline-2 sm:text-sm dark:border-white/20 dark:text-white dark:placeholder:text-zinc-400"
              />
              <ComposerSend className="min-h-10 shrink-0 rounded-lg border border-zinc-950/15 bg-white px-3 font-medium text-zinc-950 shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 disabled:opacity-50 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
                Send back
              </ComposerSend>
            </Composer>
          </>
        )}
      </DiscussionReplies>
      {!working && version > 0 && (
        <DiscussionResolve className="min-h-10 rounded-lg bg-zinc-900 px-3 font-medium text-white shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
          Accept version {version}
        </DiscussionResolve>
      )}
      <DiscussionReopen className="min-h-10 rounded-lg border border-zinc-950/15 bg-white px-3 font-medium text-zinc-950 shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
        Take it back and reopen
      </DiscussionReopen>
    </Discussion>
  );
}

export function Example() {
  const [threads, setThreads] = useState(start);
  const [selected, setSelected] = useState<Spot>("light");
  const [updates] = useState(() => {
    const update = (spot: Spot) => (change: Partial<Thread>) =>
      setThreads((all) => ({ ...all, [spot]: { ...all[spot], ...change } }));
    return { light: update("light"), button: update("button") };
  });
  const poster: PosterLooks = {
    light: threads.light.accepted ? lookOf(threads.light) : "draft",
    button: threads.button.accepted ? lookOf(threads.button) : "draft",
  };

  return (
    <ImageReview
      as="div"
      value={selected}
      onChange={(spot) => {
        if (spot) setSelected(spot);
      }}
      className="grid w-full max-w-2xl gap-3 text-base text-zinc-700 sm:text-sm dark:text-zinc-300"
    >
      <ImageReviewSurface className="relative">
        <span className="block overflow-hidden rounded-xl">
          <Poster {...poster} />
        </span>
        {spots.map((spot) => (
          <ImageReviewMarker
            key={spot}
            value={spot}
            annotation={{ kind: "point", ...threads[spot].at }}
            aria-label={`${threads[spot].title}, comment by ${threads[spot].messages[0]!.author}`}
            className="group absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) grid size-11 -translate-1/2 place-items-center rounded-full outline-none"
          >
            <span className="inline-flex rounded-full shadow-lg group-focus-visible:ring-4 group-focus-visible:ring-teal-500 group-data-selected:ring-3 group-data-selected:ring-teal-500">
              <Portraits names={[threads[spot].messages[0]!.author]} size={30} />
            </span>
          </ImageReviewMarker>
        ))}
      </ImageReviewSurface>
      <ul aria-label="Comments" className="grid grid-cols-2 gap-2">
        {spots.map((spot) => (
          <li key={spot} className="grid">
            <ImageReviewComment
              value={spot}
              className="grid rounded-xl border border-zinc-950/10 px-3 py-2 text-left outline-offset-2 outline-teal-600 hover:bg-zinc-50 focus-visible:outline-2 data-selected:border-teal-700 data-selected:bg-teal-50 dark:border-white/15 dark:hover:bg-white/5 dark:data-selected:border-teal-400 dark:data-selected:bg-teal-950"
            >
              <b className="font-semibold text-zinc-950 dark:text-white">{threads[spot].title}</b>
              {stateOf(threads[spot])}
            </ImageReviewComment>
          </li>
        ))}
      </ul>
      {spots.map((spot) => (
        <div key={spot} hidden={spot !== selected}>
          <Fix spot={spot} thread={threads[spot]} poster={poster} onUpdate={updates[spot]} />
        </div>
      ))}
    </ImageReview>
  );
}
