import { useState } from "react";
import { Status, Suggestion, Suggestions } from "@comp0/react";

const replies = [
  { label: "Plan a day trip", value: "Plan a day trip for Saturday" },
  { label: "Find a quiet beach", value: "Find a quiet beach nearby" },
  { label: "Book dinner for two", value: "Book dinner for two tonight" },
];

export function Example() {
  const [sent, setSent] = useState("");

  return (
    <div className="grid w-full max-w-md gap-3">
      <p className="w-fit rounded-2xl rounded-bl-md bg-zinc-100 px-4 py-3 text-base text-zinc-900 sm:text-sm dark:bg-zinc-800 dark:text-zinc-100">
        Welcome to Porto! What shall we sort out first?
      </p>
      <Suggestions aria-label="Suggested replies" onSend={setSent} className="flex flex-wrap gap-2">
        {replies.map((reply) => (
          <Suggestion
            key={reply.value}
            value={reply.value}
            className="rounded-full border border-teal-700/40 px-3.5 py-2 text-base text-teal-800 outline-teal-600 hover:bg-teal-50 focus-visible:outline-2 sm:text-sm dark:border-teal-400/40 dark:text-teal-300 dark:hover:bg-teal-950"
          >
            {reply.label}
          </Suggestion>
        ))}
      </Suggestions>
      <Status className="min-h-6 text-sm text-zinc-600 dark:text-zinc-400">
        {sent && `You asked: ${sent}.`}
      </Status>
    </div>
  );
}
