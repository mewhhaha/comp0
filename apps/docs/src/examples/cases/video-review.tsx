import { useId, useState } from "react";
import {
  VideoReview,
  VideoReviewAnnotation,
  VideoReviewCapture,
  VideoReviewMedia,
  VideoReviewScrubber,
  VideoReviewSelectionRange,
  type VideoReviewSelection,
} from "@comp0/react";

type Comment = { id: string; text: string; position: VideoReviewSelection };

const initialComments: readonly Comment[] = [
  { id: "frame", text: "Check the blue swatch.", position: { kind: "frame", time: 2 } },
  {
    id: "segment",
    text: "Review this color transition.",
    position: { kind: "segment", start: 5, end: 8 },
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
  const [selection, setSelection] = useState<VideoReviewSelection>({ kind: "frame", time: 0 });
  const [comments, setComments] = useState(initialComments);
  const position =
    selection.kind === "frame"
      ? `Frame at ${selection.time.toFixed(2)} s`
      : `Segment from ${selection.start.toFixed(2)} to ${selection.end.toFixed(2)} s`;

  return (
    <VideoReview
      as="section"
      aria-label="Color test video review"
      className="w-full max-w-xl space-y-4"
      value={selection}
      onChange={setSelection}
    >
      <VideoReviewMedia
        src="/video-review-demo.mp4"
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
        <VideoReviewSelectionRange className={track}>
          <span className={mark} />
        </VideoReviewSelectionRange>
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
            { id: String(previous.length), text: text.trim(), position: selection },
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
            <VideoReviewAnnotation
              value={comment.id}
              position={comment.position}
              className={`${control} grid w-full grid-cols-[minmax(0,1fr)_5rem] items-center gap-2 text-left aria-pressed:border-teal-700 dark:aria-pressed:border-teal-400`}
            >
              <span className="wrap-anywhere">{comment.text}</span>
              <span className={track} aria-hidden="true">
                <span className={mark} />
              </span>
            </VideoReviewAnnotation>
          </li>
        ))}
      </ul>
    </VideoReview>
  );
}
