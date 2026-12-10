import { type ComponentProps } from "react";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { type VideoReviewEdge, useVideoReviewContext } from "./video-review-shared.js";

export type VideoReviewCaptureProps = ComponentProps<"button"> &
  AsProp & {
    /** Captures a whole frame, or sets the start or end of a segment. */
    edge: VideoReviewEdge;
  };

export function VideoReviewCapture({
  as,
  edge,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: VideoReviewCaptureProps) {
  const { duration, capture } = useVideoReviewContext("VideoReviewCapture");
  const native = as === undefined || as === "button";
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="video-review-capture"
      {...props}
      type={native ? (props.type ?? "button") : undefined}
      {...disabledProps<HTMLButtonElement>(disabled || duration === 0, {
        native,
        onKeyDown,
        onClick(event) {
          onClick?.(event);
          if (!event.defaultPrevented) capture(edge);
        },
      })}
    />
  );
}
