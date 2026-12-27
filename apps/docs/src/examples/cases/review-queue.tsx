import { useState } from "react";
import {
  ArrowUturnLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import {
  Disclosure,
  DisclosurePanel,
  DisclosureTrigger,
  ReviewQueue,
  ReviewQueueApprove,
  ReviewQueueGroup,
  ReviewQueueItem,
  ReviewQueueReject,
  ReviewQueueTitle,
  ReviewQueueUndo,
  Status,
  type ReviewQueueDecisions,
} from "@comp0/react";

type Change = { id: string; title: string; before: string; after: string; reason?: string };

// Your model or your own rules rate the risk. The queue only needs the order.
const risky: Change[] = [
  {
    id: "refund",
    title: "Refund policy",
    before: "14 days before departure",
    after: "30 days before departure",
    reason: "Changes what customers are promised.",
  },
  {
    id: "price",
    title: "Evening tour price",
    before: "€45",
    after: "€54",
    reason: "The booking page still says €45.",
  },
  {
    id: "subject",
    title: "Cancellation email",
    before: "Your booking was cancelled",
    after: "We’re sorry, your tour can’t sail",
    reason: "Goes out to every guest on the list.",
  },
];
const small: Change[] = [
  { id: "harbor", title: "Spelling on Home", before: "harbor", after: "harbour" },
  {
    id: "comma",
    title: "Comma on About",
    before: "Boats, crew, and tea",
    after: "Boats, crew and tea",
  },
  { id: "dash", title: "Hours on Contact", before: "9-17", after: "9–17" },
  { id: "caps", title: "Capitals in the menu", before: "Book A Seat", after: "Book a seat" },
];

const smallIds = small.map(({ id }) => id);
const order = [...risky, ...small].map(({ id }) => id);

function ChangeCard({ id, title, before, after, reason }: Change) {
  return (
    <ReviewQueueItem
      value={id}
      swipe
      className="group/item relative overflow-hidden rounded-2xl bg-zinc-100 outline-offset-2 outline-teal-600 focus-visible:outline-2 data-[swipe=approved]:bg-teal-700 data-[swipe=rejected]:bg-rose-700 dark:bg-zinc-800 dark:outline-teal-400"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-between px-5 text-zinc-500 group-data-swipe/item:text-white"
      >
        <CheckIcon className="size-5" />
        <XMarkIcon className="size-5" />
      </span>
      <div className="relative grid translate-x-(--comp0-review-queue-swipe) gap-2 rounded-2xl border border-zinc-950/10 bg-white p-4 group-data-current/item:border-teal-700 group-data-verdict/item:py-2.5 motion-safe:not-group-data-dragging/item:transition-transform dark:border-white/10 dark:bg-zinc-900 dark:group-data-current/item:border-teal-400">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-3">
          <ReviewQueueTitle className="font-semibold text-zinc-950 dark:text-white">
            {title}
          </ReviewQueueTitle>
          <span className="hidden items-center gap-1 text-teal-800 group-data-[verdict=approved]/item:flex dark:text-teal-300">
            <CheckIcon className="size-4" />
            Approved
          </span>
          <span className="hidden items-center gap-1 text-rose-700 group-data-[verdict=rejected]/item:flex dark:text-rose-300">
            <XMarkIcon className="size-4" />
            Rejected
          </span>
        </div>
        <div className="grid gap-3 group-data-verdict/item:hidden">
          <p className="text-zinc-700 dark:text-zinc-300">
            <del className="text-zinc-600 dark:text-zinc-400">{before}</del>{" "}
            <ins className="font-medium text-zinc-950 decoration-teal-600 underline-offset-3 dark:text-white dark:decoration-teal-400">
              {after}
            </ins>
          </p>
          {reason && <p className="text-zinc-600 dark:text-zinc-400">{reason}</p>}
          <div className="flex gap-2">
            <ReviewQueueReject className="min-h-10 flex-1 rounded-lg border border-zinc-950/15 bg-white px-3 font-medium text-zinc-950 shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
              Reject
            </ReviewQueueReject>
            <ReviewQueueApprove className="min-h-10 flex-1 rounded-lg bg-zinc-900 px-3 font-medium text-white shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
              Approve
            </ReviewQueueApprove>
          </div>
        </div>
      </div>
    </ReviewQueueItem>
  );
}

export function Example() {
  const [decisions, setDecisions] = useState<ReviewQueueDecisions>({});
  const done = order.filter((id) => decisions[id]).length;
  const waiting = smallIds.filter((id) => !decisions[id]).length;

  return (
    <ReviewQueue
      aria-label="Changes to the website"
      values={order}
      decisions={decisions}
      onDecisionsChange={setDecisions}
      className="grid w-full max-w-md gap-3 rounded-2xl text-base outline-offset-4 outline-teal-600 focus-visible:outline-2 sm:text-sm dark:outline-teal-400"
    >
      <div className="flex min-h-10 items-center justify-between gap-3">
        <Status className="font-medium text-zinc-950 tabular-nums dark:text-white">
          {done === order.length ? "All changes reviewed" : `${done} of ${order.length} reviewed`}
        </Status>
        <ReviewQueueUndo className="flex min-h-10 items-center gap-1.5 rounded-lg border border-zinc-950/15 bg-white px-3 font-medium text-zinc-950 shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 disabled:opacity-50 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800">
          <ArrowUturnLeftIcon className="size-4" />
          Undo
        </ReviewQueueUndo>
      </div>
      {risky.map((change) => (
        <ChangeCard key={change.id} {...change} />
      ))}
      <ReviewQueueGroup
        values={smallIds}
        className="rounded-2xl border border-zinc-950/10 p-4 outline-offset-2 outline-teal-600 focus-visible:outline-2 dark:border-white/10 dark:outline-teal-400"
      >
        <Disclosure className="grid gap-3">
          <DisclosureTrigger className="group flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 rounded-md outline-offset-2 outline-zinc-500 focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
            <ReviewQueueTitle className="font-semibold text-zinc-950 dark:text-white">
              {small.length} small text fixes
            </ReviewQueueTitle>
            <ChevronDownIcon className="size-4 text-zinc-500 transition-transform group-data-open:rotate-180 motion-reduce:transition-none dark:text-zinc-400" />
          </DisclosureTrigger>
          <DisclosurePanel className="grid gap-2 pt-3">
            {small.map((change) => (
              <ChangeCard key={change.id} {...change} />
            ))}
          </DisclosurePanel>
        </Disclosure>
        <ReviewQueueApprove className="mt-3 min-h-10 w-full rounded-lg bg-zinc-900 px-3 font-medium text-white shadow-xs outline-offset-2 outline-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 disabled:bg-zinc-200 disabled:text-zinc-600 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:disabled:bg-zinc-800 dark:disabled:text-zinc-400">
          {waiting === 0 ? "All decided" : `Approve ${waiting} together`}
        </ReviewQueueApprove>
      </ReviewQueueGroup>
    </ReviewQueue>
  );
}
