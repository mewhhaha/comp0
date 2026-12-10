import { useId, useRef, useState } from "react";
import {
  ImageReview,
  ImageReviewComment,
  ImageReviewMarker,
  ImageReviewPreview,
  ImageReviewSurface,
  type ImageReviewAnnotation,
} from "@comp0/react";
type Comment = {
  id: string;
  annotation: ImageReviewAnnotation;
  text: string;
};

const initialComments: Comment[] = [
  {
    id: "ink",
    annotation: { kind: "point", x: 0.53, y: 0.2 },
    text: "Check alignment of the cobalt ink here.",
  },
  {
    id: "controls",
    annotation: { kind: "region", x: 0.03, y: 0.58, width: 0.94, height: 0.21 },
    text: "Keep the ink label close to its selector.",
  },
];

export function Example() {
  const hints = useId();
  const nextId = useRef(1);
  const surface = useRef<HTMLDivElement>(null);
  const [comments, setComments] = useState(initialComments);
  const [selected, setSelected] = useState<string | null>(initialComments[0]!.id);
  const [mode, setMode] = useState<ImageReviewAnnotation["kind"] | undefined>();
  const [draft, setDraft] = useState<ImageReviewAnnotation>();
  const [text, setText] = useState("");

  return (
    <ImageReview
      as="div"
      className="grid max-w-3xl gap-4"
      value={selected}
      onChange={setSelected}
      mode={mode}
      onCreate={(annotation) => setDraft(annotation)}
    >
      <div>
        <label className="flex flex-wrap items-center gap-2">
          Annotation tool
          <select
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
            value={mode ?? ""}
            onChange={(event) => {
              const next = event.currentTarget.value;
              setMode(next === "point" || next === "region" ? next : undefined);
            }}
          >
            <option value="">Browse comments</option>
            <option value="point">Add a point</option>
            <option value="region">Add a region</option>
          </select>
        </label>
        <p id={hints} className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          Place a point with a click, or drag or click two corners for a region. With the image
          focused, move with the arrow keys and press Enter to place a point or each corner.
        </p>
      </div>
      <ImageReviewSurface
        ref={surface}
        aria-label="Annotate the print proof"
        aria-describedby={hints}
        className="relative w-full max-w-[488px] rounded-lg outline-offset-4 focus-visible:outline-2 focus-visible:outline-teal-700"
      >
        <img
          src="/genui-previews/print-proof.jpg"
          width={488}
          height={426}
          alt="Print proof with black and cobalt rings above ink and plate-offset controls"
          draggable={false}
          className="block h-auto w-full rounded-lg"
        />
        {comments.map((comment, index) => (
          <ImageReviewMarker
            key={comment.id}
            value={comment.id}
            annotation={comment.annotation}
            aria-label={`Comment ${index + 1}: ${comment.text}`}
            className="absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) rounded border-2 border-zinc-950 bg-white/70 text-sm font-bold text-zinc-950 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 data-selected:z-10 data-selected:border-teal-700 data-selected:bg-teal-100/80 data-[kind=point]:size-8 data-[kind=point]:-translate-1/2 data-[kind=region]:h-(--comp0-image-review-height) data-[kind=region]:w-(--comp0-image-review-width) data-[kind=region]:grid data-[kind=region]:place-items-start data-[kind=region]:p-1"
          >
            {index + 1}
          </ImageReviewMarker>
        ))}
        <ImageReviewPreview className="absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) z-20 rounded border-2 border-dashed border-blue-700 bg-blue-100/60 data-[kind=point]:size-4 data-[kind=point]:-translate-1/2 data-[kind=region]:h-(--comp0-image-review-height) data-[kind=region]:w-(--comp0-image-review-width)" />
        {draft && (
          <ImageReviewPreview
            annotation={draft}
            className="absolute top-(--comp0-image-review-y) left-(--comp0-image-review-x) z-20 rounded border-2 border-blue-700 bg-blue-100/60 data-[kind=point]:size-5 data-[kind=point]:-translate-1/2 data-[kind=region]:h-(--comp0-image-review-height) data-[kind=region]:w-(--comp0-image-review-width)"
          />
        )}
      </ImageReviewSurface>
      {draft && (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!text.trim()) return;
            const id = `note-${nextId.current++}`;
            setComments((previous) => [...previous, { id, annotation: draft, text: text.trim() }]);
            setSelected(id);
            setDraft(undefined);
            setText("");
            surface.current?.focus();
          }}
        >
          <label className="grid gap-1">
            Comment
            <textarea
              required
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-md border border-zinc-300 px-3 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              Save comment
            </button>
            <button
              type="button"
              className="rounded-md border border-zinc-300 px-3 py-2 font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              onClick={() => {
                setDraft(undefined);
                setText("");
                surface.current?.focus();
              }}
            >
              Cancel comment
            </button>
          </div>
        </form>
      )}
      <ol className="grid gap-2">
        {comments.map((comment, index) => (
          <li key={comment.id}>
            <ImageReviewComment
              value={comment.id}
              className="rounded-md border border-zinc-300 px-3 py-2 text-left outline-offset-2 data-selected:border-teal-700 data-selected:bg-teal-50 dark:border-zinc-700 dark:data-selected:bg-teal-950"
            >
              {index + 1}. {comment.text}
            </ImageReviewComment>
          </li>
        ))}
      </ol>
    </ImageReview>
  );
}
