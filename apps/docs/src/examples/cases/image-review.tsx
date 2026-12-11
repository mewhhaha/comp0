import { useId, useRef, useState, type CSSProperties } from "react";
import { ChatBubbleOvalLeftIcon, XMarkIcon } from "@heroicons/react/16/solid";
import {
  Button,
  ImageReview,
  ImageReviewComment,
  ImageReviewMarker,
  ImageReviewPreview,
  ImageReviewSurface,
  Popover,
  PopoverArrow,
  PopoverContent,
  PopoverTrigger,
  ToggleButton,
  type ImageReviewAnnotation,
} from "@comp0/react";

type Message = { author: string; time: string; text: string };
type Thread = { id: string; annotation: ImageReviewAnnotation; messages: Message[] };

const initialThreads: Thread[] = [
  {
    id: "headline",
    annotation: { kind: "point", x: 0.53, y: 0.31 },
    messages: [
      {
        author: "Maya",
        time: "2h ago",
        text: "Love this line. Could it sit a little higher so the sun gets more room?",
      },
      { author: "Jon", time: "1h ago", text: "Agreed, moving it up 40 px." },
    ],
  },
  {
    id: "lighthouse",
    annotation: { kind: "point", x: 0.835, y: 0.42 },
    messages: [
      { author: "Jon", time: "45m ago", text: "Should the lamp be lit? It is nearly dark." },
    ],
  },
  {
    id: "button",
    annotation: { kind: "point", x: 0.235, y: 0.7 },
    messages: [
      { author: "Priya", time: "10m ago", text: "Say “Book tonight” here. It tested better." },
    ],
  },
];

/** Opens away from the nearest edge, and slides along the image so its tail meets the dot. */
function bubblePosition({ x, y }: ImageReviewAnnotation) {
  const style: Record<string, string> = { left: `${x * 100}%`, translate: `-${x * 100}%` };
  if (y > 0.5) style["bottom"] = `calc(${(1 - y) * 100}% + 1.25rem)`;
  else style["top"] = `calc(${y * 100}% + 1.25rem)`;
  return style as CSSProperties;
}

type CommentProps = {
  thread: Thread;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (text: string) => void;
};

/** A dot on the image and the bubble it opens. */
function Comment({ thread, open, onOpenChange, onSend }: CommentProps) {
  const dot = useRef<HTMLButtonElement>(null);
  const { annotation, messages } = thread;
  const isNew = messages.length === 0;

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <ImageReviewMarker
        as={PopoverTrigger}
        ref={dot}
        value={thread.id}
        annotation={annotation}
        aria-label={`Comment by ${messages[0]?.author ?? "you"}`}
        className="group absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) z-10 grid size-10 -translate-1/2 place-items-center rounded-full outline-none focus-visible:z-30"
      >
        <span className="size-5 rounded-full border-[3px] border-white bg-teal-600 shadow-lg transition-transform group-hover:scale-125 group-focus-visible:ring-3 group-focus-visible:ring-zinc-950 group-data-selected:scale-125" />
      </ImageReviewMarker>
      <PopoverContent
        popover="none"
        aria-label={isNew ? "New comment" : `Comment by ${messages[0]?.author}`}
        style={bubblePosition(annotation)}
        className="absolute z-20 w-70 rounded-2xl bg-white p-3 text-sm shadow-xl ring-1 shadow-zinc-950/20 ring-zinc-950/10 outline-none dark:bg-zinc-800 dark:ring-white/15"
      >
        <PopoverArrow
          data-above={annotation.y > 0.5 || undefined}
          style={{ left: `clamp(1rem, ${annotation.x * 100}%, 100% - 1rem)` }}
          className="absolute -top-1.5 size-3 -translate-x-1/2 rotate-45 rounded-tl-xs border-t border-l border-zinc-950/10 bg-white data-above:top-auto data-above:-bottom-1.5 data-above:rotate-225 dark:border-white/15 dark:bg-zinc-800"
        />
        <Button
          aria-label="Close comment"
          onClick={() => {
            dot.current?.focus();
            onOpenChange(false);
          }}
          className="absolute top-2 right-2 grid size-7 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-teal-600 dark:text-zinc-400 dark:hover:bg-white/10"
        >
          <XMarkIcon className="size-4" />
        </Button>
        {isNew && (
          <p className="leading-7 font-semibold text-zinc-950 dark:text-white">New comment</p>
        )}
        <ul className="grid gap-3">
          {messages.map((message, index) => (
            <li key={index} className="grid grid-cols-[auto_1fr] gap-x-2">
              <span
                aria-hidden="true"
                className="row-span-2 grid size-7 place-items-center rounded-full bg-teal-100 text-xs font-semibold text-teal-900 dark:bg-teal-900 dark:text-teal-100"
              >
                {message.author[0]}
              </span>
              <p className="text-xs leading-7 text-zinc-500 dark:text-zinc-400">
                <b className="font-semibold text-zinc-950 dark:text-white">{message.author}</b>{" "}
                {message.time}
              </p>
              <p className="text-zinc-800 dark:text-zinc-200">{message.text}</p>
            </li>
          ))}
        </ul>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const text = new FormData(form).get("text");
            if (typeof text !== "string" || !text.trim()) return;
            onSend(text.trim());
            form.reset();
          }}
        >
          <input
            name="text"
            required
            autoComplete="off"
            autoFocus={isNew}
            aria-label={isNew ? "Comment" : "Reply"}
            placeholder={isNew ? "Add a comment" : "Reply"}
            className="min-w-0 flex-1 rounded-full border border-zinc-950/15 bg-transparent px-3 py-1.5 text-base text-zinc-950 outline-teal-600 placeholder:text-zinc-500 focus-visible:outline-2 sm:text-sm dark:border-white/20 dark:text-white dark:placeholder:text-zinc-400"
          />
          <Button
            type="submit"
            className="rounded-full bg-teal-700 px-3 py-1.5 font-medium text-white outline-offset-2 outline-teal-600 hover:bg-teal-800 focus-visible:outline-2 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
          >
            Send
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export function Example() {
  const hint = useId();
  const nextId = useRef(1);
  const addButton = useRef<HTMLButtonElement>(null);
  const [threads, setThreads] = useState(initialThreads);
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  function select(id: string | null) {
    setSelected(id);
    // Leaving a bubble without writing anything takes its dot away again.
    const kept = threads.filter((thread) => thread.id === id || thread.messages.length > 0);
    if (kept.length === threads.length) return;
    setThreads(kept);
    addButton.current?.focus();
  }

  function create(annotation: ImageReviewAnnotation) {
    const id = `comment-${nextId.current++}`;
    setThreads((all) => [...all, { id, annotation, messages: [] }]);
    setSelected(id);
    setAdding(false);
  }

  function send(id: string, text: string) {
    const message = { author: "You", time: "Just now", text };
    setThreads((all) =>
      all.map((thread) =>
        thread.id === id ? { ...thread, messages: [...thread.messages, message] } : thread,
      ),
    );
  }

  return (
    <ImageReview
      as="div"
      className="grid w-full max-w-2xl gap-3"
      value={selected}
      onChange={select}
      mode={adding ? "point" : undefined}
      onCreate={create}
    >
      <div className="flex min-h-10 items-center justify-between gap-4">
        <p id={hint} className="text-sm text-zinc-600 dark:text-zinc-400">
          {adding
            ? "Click the picture, or press the arrow keys and Enter."
            : "Select a dot to read it."}
        </p>
        <ToggleButton
          ref={addButton}
          selected={adding}
          onChange={(next) => {
            select(null);
            setAdding(next);
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-zinc-950/15 px-3 py-1.5 text-sm font-medium text-zinc-950 outline-teal-600 hover:bg-zinc-100 focus-visible:outline-2 data-selected:border-teal-700 data-selected:bg-teal-50 dark:border-white/20 dark:text-white dark:hover:bg-white/10 dark:data-selected:border-teal-400 dark:data-selected:bg-teal-950"
        >
          <ChatBubbleOvalLeftIcon className="size-4" />
          Add comment
        </ToggleButton>
      </div>
      <ImageReviewSurface
        aria-label="Landing page design"
        aria-describedby={hint}
        data-adding={adding || undefined}
        className="relative rounded-xl outline-offset-2 outline-teal-600 focus-visible:outline-2 data-adding:cursor-crosshair"
      >
        <img
          src="/image-review-demo.webp"
          width={1600}
          height={1000}
          alt="Landing page for Harbour Lights: a sailboat at sunset beside a lighthouse, the headline “Catch the last light at sea”, and a Book a seat button"
          draggable={false}
          onPointerDown={() => select(null)}
          className="block h-auto w-full rounded-xl"
        />
        {threads.map((thread) => (
          <Comment
            key={thread.id}
            thread={thread}
            open={thread.id === selected}
            onOpenChange={(open) => select(open ? thread.id : null)}
            onSend={(text) => send(thread.id, text)}
          />
        ))}
        <ImageReviewPreview className="absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) size-5 -translate-1/2 rounded-full border-[3px] border-white bg-teal-600/50" />
      </ImageReviewSurface>
      <ul aria-label="Comments" className="flex flex-wrap gap-2">
        {threads.map(({ id, messages: [first] }) => {
          if (!first) return null;
          return (
            <li key={id}>
              <ImageReviewComment
                value={id}
                className="flex items-center gap-2 rounded-full border border-zinc-950/10 px-3 py-1.5 text-sm text-zinc-600 outline-teal-600 hover:bg-zinc-100 focus-visible:outline-2 data-selected:border-teal-700 data-selected:bg-teal-50 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/5 dark:data-selected:border-teal-400 dark:data-selected:bg-teal-950"
              >
                <span className="size-2 rounded-full bg-teal-600 dark:bg-teal-400" />
                <b className="font-medium text-zinc-950 dark:text-white">{first.author}</b>
                {first.time}
              </ImageReviewComment>
            </li>
          );
        })}
      </ul>
    </ImageReview>
  );
}
