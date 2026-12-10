import { useId, useState } from "react";
import {
  VideoReview,
  VideoReviewCapture,
  VideoReviewMarker,
  VideoReviewMedia,
  VideoReviewPreview,
  VideoReviewScrubber,
  type VideoReviewAnnotation,
} from "@comp0/react";

type Comment = { id: string; text: string; annotation: VideoReviewAnnotation };

const initialComments: readonly Comment[] = [
  { id: "frame", text: "Check the blue swatch.", annotation: { kind: "frame", time: 2 } },
  {
    id: "segment",
    text: "Review this color transition.",
    annotation: { kind: "segment", start: 5, end: 8 },
  },
];

const control =
  "rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-950 focus-visible:outline-2 focus-visible:outline-teal-700 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-100 dark:focus-visible:outline-teal-400";
const track = "relative block h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700";
const mark =
  "absolute inset-y-0 left-[min(var(--comp0-video-review-start),calc(100%_-_0.25rem))] right-[calc(100%_-_var(--comp0-video-review-end))] min-w-1 rounded-full bg-teal-700 dark:bg-teal-400";

export function Example() {
  const descriptionId = useId();
  const scrubberId = useId();
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState<VideoReviewAnnotation>({ kind: "frame", time: 0 });
  const [comments, setComments] = useState(initialComments);
  const position =
    draft.kind === "frame"
      ? `Frame at ${draft.time.toFixed(2)} s`
      : `Segment from ${draft.start.toFixed(2)} to ${draft.end.toFixed(2)} s`;

  return (
    <VideoReview
      as="section"
      aria-label="Color test video review"
      className="w-full max-w-xl space-y-4"
      value={selected}
      onChange={setSelected}
      onCreate={setDraft}
    >
      <VideoReviewMedia
        src="/video-review-demo.webm"
        preload="metadata"
        aria-describedby={descriptionId}
        className="aspect-video w-full rounded-lg bg-zinc-950"
      />
      <p id={descriptionId} className="text-sm text-zinc-600 dark:text-zinc-300">
        Silent test footage showing colored bars and moving geometric patterns.
      </p>
      <div>
        <label htmlFor={scrubberId} className="text-sm font-medium">
          Video position
        </label>
        <VideoReviewScrubber
          id={scrubberId}
          step={0.25}
          className="block h-8 w-full accent-teal-700 dark:accent-teal-400"
        />
        <VideoReviewPreview className={track}>
          <span className={mark} />
        </VideoReviewPreview>
      </div>
      <div className="flex flex-wrap gap-2">
        <VideoReviewCapture edge="frame" className={control}>
          Use current frame
        </VideoReviewCapture>
        <VideoReviewCapture edge="start" className={control}>
          Set segment start
        </VideoReviewCapture>
        <VideoReviewCapture edge="end" className={control}>
          Set segment end
        </VideoReviewCapture>
      </div>
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const text = new FormData(form).get("comment");
          if (typeof text !== "string" || text.trim() === "") return;
          setComments((previous) => [
            ...previous,
            { id: String(previous.length), text: text.trim(), annotation: draft },
          ]);
          form.reset();
        }}
      >
        <label className="min-w-40 flex-1 text-sm font-medium">
          Comment
          <input name="comment" required className={`mt-1 block w-full ${control}`} />
        </label>
        <button type="submit" className={control}>
          Add comment
        </button>
        <output className="w-full text-sm text-zinc-600 dark:text-zinc-300">{position}</output>
      </form>
      <ul aria-label="Timeline comments" className="space-y-2">
        {comments.map((comment) => (
          <li key={comment.id}>
            <VideoReviewMarker
              value={comment.id}
              annotation={comment.annotation}
              className={`${control} grid w-full grid-cols-[minmax(0,1fr)_5rem] items-center gap-2 text-left data-selected:border-teal-700 dark:data-selected:border-teal-400`}
            >
              <span className="wrap-anywhere">{comment.text}</span>
              <span className={track} aria-hidden="true">
                <span className={mark} />
              </span>
            </VideoReviewMarker>
          </li>
        ))}
      </ul>
    </VideoReview>
  );
}
