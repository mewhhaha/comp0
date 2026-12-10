import { type ChangeEvent, type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { formatTime, useVideoReviewContext } from "./video-review-shared.js";

export type VideoReviewScrubberProps = Omit<
  ComponentProps<"input">,
  "type" | "min" | "max" | "value" | "defaultValue" | "aria-valuetext"
> &
  AsProp;

export function VideoReviewScrubber({
  as,
  step = "any",
  disabled,
  onChange,
  ...props
}: VideoReviewScrubberProps) {
  const { duration, time, seek } = useVideoReviewContext("VideoReviewScrubber");
  const Part = partElement(as, "input");
  return (
    <Part
      data-comp0="video-review-scrubber"
      {...props}
      type="range"
      min={0}
      max={duration}
      step={step}
      value={time}
      disabled={disabled || duration === 0}
      aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        if (!event.defaultPrevented) seek(event.currentTarget.valueAsNumber);
      }}
    />
  );
}
