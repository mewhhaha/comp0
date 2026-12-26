import { useEffect, useRef, type ComponentProps, type SyntheticEvent } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { coverageAttributes, useReviewCoverageContext } from "./review-coverage-shared.js";

export type ReviewCoverageMediaProps = ComponentProps<"video"> &
  AsProp & {
    /** Which part this is, one of the keys of `revisions`. */
    value: string;
  };

/**
 * A video, or with `as="audio"` a recording, whose played stretches count as seen. Skipping
 * ahead does not. It shows the browser's controls unless `controls` is false.
 */
export function ReviewCoverageMedia({
  as,
  value,
  controls = true,
  style,
  onTimeUpdate,
  onPlay,
  onSeeking,
  onSeeked,
  onEmptied,
  ref,
  ...props
}: ReviewCoverageMediaProps) {
  const element = useRef<HTMLVideoElement>(null);
  /** Where the stretch being played started, or null while the position is jumping. */
  const from = useRef<number | null>(null);
  const coverage = useReviewCoverageContext("ReviewCoverageMedia");
  const { see, register } = coverage;
  const mediaRef = useComposedRefs<HTMLVideoElement>(ref, element);

  useEffect(() => {
    if (element.current) return register(value, element.current);
  }, [value, register]);

  function start(event: SyntheticEvent<HTMLVideoElement>) {
    from.current = event.currentTarget.currentTime;
  }

  function stop() {
    from.current = null;
  }

  const { style: coverageStyle, ...attributes } = coverageAttributes(coverage, value);
  const Part = partElement(as, "video");
  return (
    // The host supplies captions or a transcript for the media it provides.
    <Part
      data-comp0="review-coverage-media"
      {...props}
      ref={mediaRef}
      controls={controls}
      style={{ ...style, ...coverageStyle }}
      {...attributes}
      onPlay={(event) => {
        onPlay?.(event);
        start(event);
      }}
      onSeeking={(event) => {
        onSeeking?.(event);
        stop();
      }}
      onSeeked={(event) => {
        onSeeked?.(event);
        start(event);
      }}
      onEmptied={(event) => {
        onEmptied?.(event);
        stop();
      }}
      onTimeUpdate={(event) => {
        onTimeUpdate?.(event);
        const { currentTime, duration, seeking } = event.currentTarget;
        if (seeking || !Number.isFinite(duration) || duration <= 0) return;
        // Playback can start before React listens, and then the first update is the start.
        const started = from.current ?? currentTime;
        from.current = currentTime;
        if (currentTime > started) see(value, [started / duration, currentTime / duration]);
      }}
    />
  );
}
