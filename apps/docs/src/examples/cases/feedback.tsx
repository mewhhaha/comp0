import { useState } from "react";
import { HandThumbDownIcon, HandThumbUpIcon } from "@heroicons/react/16/solid";
import { Feedback, FeedbackButton, Status } from "@comp0/react";

const thanks = {
  "": "",
  good: "Glad that helped.",
  bad: "Thanks, we will look into it.",
};

export function Example() {
  const [rating, setRating] = useState<"good" | "bad" | "">("");

  return (
    <div className="grid w-full max-w-md gap-2">
      <p className="rounded-2xl rounded-bl-md bg-zinc-100 px-4 py-3 text-base text-zinc-900 sm:text-sm dark:bg-zinc-800 dark:text-zinc-100">
        Yes, you can bring a bike on the 07:40. Book a cycle space with your ticket; there are six
        on each train.
      </p>
      <div className="flex min-h-9 items-center gap-3">
        <Feedback
          aria-label="Rate this answer"
          value={rating}
          onChange={setRating}
          className="flex gap-1"
        >
          <FeedbackButton
            value="good"
            aria-label="Good answer"
            className="grid size-9 place-items-center rounded-full text-zinc-500 outline-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 data-selected:bg-teal-100 data-selected:text-teal-800 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white dark:data-selected:bg-teal-900 dark:data-selected:text-teal-100"
          >
            <HandThumbUpIcon className="size-5" />
          </FeedbackButton>
          <FeedbackButton
            value="bad"
            aria-label="Bad answer"
            className="grid size-9 place-items-center rounded-full text-zinc-500 outline-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 data-selected:bg-teal-100 data-selected:text-teal-800 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white dark:data-selected:bg-teal-900 dark:data-selected:text-teal-100"
          >
            <HandThumbDownIcon className="size-5" />
          </FeedbackButton>
        </Feedback>
        <Status className="text-sm text-zinc-600 dark:text-zinc-400">{thanks[rating]}</Status>
      </div>
    </div>
  );
}
