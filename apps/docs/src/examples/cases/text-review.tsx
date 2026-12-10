import { useId, useState, type FormEvent } from "react";
import {
  TextReview,
  TextReviewAdd,
  TextReviewPassage,
  TextReviewComment,
  TextReviewSelection,
  type TextReviewAnnotation,
} from "@comp0/react";

type Note = TextReviewAnnotation & { comments: readonly string[] };

const passage =
  "The first field reports arrived in spring. The team recorded water levels and compared them with the previous season.";
const startingNotes: Note[] = [
  {
    value: "water",
    anchor: {
      start: passage.indexOf("water levels"),
      end: passage.indexOf("water levels") + "water levels".length,
      exact: "water levels",
      prefix: "spring. The team recorded ",
      suffix: " and compared them with the",
    },
    comments: ["Add the dates of the measurements."],
  },
];

const border = "rounded border border-zinc-400 px-3 py-2 dark:border-zinc-600";
const button =
  "rounded border border-zinc-400 px-3 py-2 enabled:hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-600 dark:enabled:hover:bg-zinc-800";

export function Example() {
  const id = useId();
  const [annotations, setAnnotations] = useState(startingNotes);
  const [selected, setSelected] = useState<string | null>(null);
  const active = annotations.find((item) => item.value === selected);

  function addComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const comment = new FormData(form).get("comment");
    if (typeof comment !== "string" || !comment.trim() || !active) return;
    setAnnotations((items) =>
      items.map((item) =>
        item.value === active.value
          ? { ...item, comments: [...item.comments, comment.trim()] }
          : item,
      ),
    );
    form.reset();
  }

  return (
    <TextReview
      as="div"
      className="grid w-full max-w-xl gap-4"
      annotations={annotations}
      value={selected}
      onChange={setSelected}
      onCreate={(anchor) => {
        const value = crypto.randomUUID();
        setAnnotations((items) => [...items, { value, anchor, comments: [] }]);
        setSelected(value);
      }}
    >
      <style>
        {[
          "::highlight(comp0-text-review) { background-color: #fef08a; color: #242014; }",
          "::highlight(comp0-text-review-active) { background-color: #fbbf24; color: #242014; }",
          "@media (forced-colors: active) { ::highlight(comp0-text-review), ::highlight(comp0-text-review-active) { background-color: Highlight; color: HighlightText; } }",
        ].join("\n")}
      </style>
      <TextReviewPassage as="p" className="leading-relaxed">
        The first field reports arrived in spring. The team recorded <strong>water levels</strong>{" "}
        and compared them with the previous season.
      </TextReviewPassage>
      <label className="grid gap-1" htmlFor={`${id}-selection`}>
        Select text with the keyboard
        <TextReviewSelection id={`${id}-selection`} rows={3} className={border} />
      </label>
      <TextReviewAdd className={button}>Add highlight</TextReviewAdd>
      <ul className="grid list-none gap-2 p-0" aria-label="Highlights and comments">
        {annotations.map((item) => (
          <li key={item.value}>
            <TextReviewComment
              value={item.value}
              className={`${button} data-selected:bg-amber-100 dark:data-selected:bg-amber-950`}
              aria-controls={id}
            >
              {item.anchor.exact} ({item.comments.length})
            </TextReviewComment>
          </li>
        ))}
      </ul>
      <section id={id} aria-label="Comments" hidden={!active}>
        {active && (
          <div className="grid gap-3">
            <h3 className="font-semibold">Comments on “{active.anchor.exact}”</h3>
            {active.comments.length > 0 && (
              <ul className="list-disc ps-6">
                {active.comments.map((comment, index) => (
                  <li key={index}>{comment}</li>
                ))}
              </ul>
            )}
            <form onSubmit={addComment} className="grid gap-2">
              <label className="grid gap-1">
                Comment
                <textarea className={border} name="comment" rows={2} required />
              </label>
              <button type="submit" className={button}>
                Post comment
              </button>
            </form>
          </div>
        )}
      </section>
    </TextReview>
  );
}
