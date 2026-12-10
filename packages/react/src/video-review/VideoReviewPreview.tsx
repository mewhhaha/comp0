import { type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { rangeStyle, useVideoReviewContext } from "./video-review-shared.js";

export type VideoReviewPreviewProps = ComponentProps<"div"> & AsProp;

/** The frame or segment captured so far, as a range for styling. */
export function VideoReviewPreview({ as, style, ...props }: VideoReviewPreviewProps) {
  const { duration, draft } = useVideoReviewContext("VideoReviewPreview");
  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="video-review-preview"
      {...props}
      aria-hidden="true"
      data-kind={draft.kind}
      style={{ ...rangeStyle(draft, duration), ...style }}
    />
  );
}
