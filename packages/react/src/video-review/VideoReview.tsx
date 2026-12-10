import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
  type RefCallback,
} from "react";
import { useComposedRefs, useControllableState } from "@comp0/core";
import { disabledProps } from "../internal/disabled.js";
import { writingDirection } from "../internal/writing-direction.js";
import { useWarnOnce } from "../internal/dev.js";
import { partElement, rootElement, type AsProp, type RootProps } from "../internal/polymorphic.js";
import {
  captureSelection,
  clipTime,
  describeSelection,
  firstFrame,
  formatTime,
  rangeStyle,
  sameSelection,
  selectionRange,
  useVideoReviewContext,
  validSelection,
  VideoReviewContext,
  type VideoReviewEdge,
  type VideoReviewSelection,
} from "./video-review-shared.js";

const emptyMedia = { duration: 0, time: 0 };
const mediaEvents = [
  "loadedmetadata",
  "durationchange",
  "emptied",
  "timeupdate",
  "seeking",
  "seeked",
] as const;

export type VideoReviewProps = RootProps<{
  children?: ReactNode;
  value?: VideoReviewSelection | undefined;
  defaultValue?: VideoReviewSelection | undefined;
  onChange?: ((selection: VideoReviewSelection) => void) | undefined;
}>;

export function VideoReview({
  as,
  children,
  value,
  defaultValue,
  onChange,
  ...props
}: VideoReviewProps) {
  const warn = useWarnOnce();
  const media = useRef<HTMLVideoElement | null>(null);
  const pendingSeek = useRef<{ time: number; followEnd: boolean } | null>(null);
  const [{ duration, time }, setTiming] = useState(emptyMedia);
  const [annotation, setAnnotation] = useState<string | null>(null);
  const [requested, setSelection] = useControllableState({
    value,
    defaultValue: defaultValue ?? firstFrame,
    onChange,
  });

  // Keep the ref callback stable so updating playback state does not reconnect the media.
  const setMedia: RefCallback<HTMLVideoElement> = useCallback((element) => {
    media.current = element;
    if (!element) return;
    const sync = (event?: Event) => {
      const currentTime = element.currentTime;
      const currentDuration = element.duration;
      const duration =
        Number.isFinite(currentDuration) && currentDuration > 0 ? currentDuration : 0;
      const pending = pendingSeek.current;
      // While a seek is in progress, an earlier completion event can still be queued.
      // Once seeking is false, the media clock also reflects any seek made through its ref.
      if (event?.type === "emptied") {
        pendingSeek.current = null;
      } else if (event?.type === "seeked" && !element.seeking) {
        pendingSeek.current = null;
        // The decoder can extend the reported duration as it reaches the old end.
        // Follow that update once, only if the requested seek actually completed.
        if (pending?.followEnd && currentTime === pending.time && duration > pending.time) {
          pendingSeek.current = { time: duration, followEnd: false };
          element.currentTime = duration;
        }
      }
      const time = clipTime(pendingSeek.current?.time ?? currentTime, duration);
      setTiming((previous) =>
        previous.duration === duration && previous.time === time ? previous : { duration, time },
      );
    };
    sync();
    for (const event of mediaEvents) element.addEventListener(event, sync);
    return () => {
      for (const event of mediaEvents) element.removeEventListener(event, sync);
      if (media.current === element) {
        media.current = null;
        pendingSeek.current = null;
        setTiming(emptyMedia);
      }
    };
  }, []);

  let selection = requested;
  if (!validSelection(selection)) {
    warn(
      "VideoReview:selection",
      "VideoReview requires finite, nonnegative times and an ordered segment. The selection was reset to the first frame.",
    );
    selection = firstFrame;
  }

  function seek(next: number | "end") {
    const video = media.current;
    if (!video || duration === 0) return;
    const time = next === "end" ? duration : clipTime(next, duration);
    // Some video engines report the previous frame until the decoder finishes seeking.
    if (video.currentTime !== time || video.seeking) {
      pendingSeek.current = { time, followEnd: next === "end" };
      video.currentTime = time;
    } else {
      pendingSeek.current = null;
    }
    setTiming({ duration, time });
  }

  function capture(edge: VideoReviewEdge) {
    const video = media.current;
    if (!video || duration === 0) return;
    video.pause();
    const time = clipTime(pendingSeek.current?.time ?? video.currentTime, duration);
    setAnnotation(null);
    setSelection(captureSelection(selection, edge, time));
  }

  function selectAnnotation(value: string, next: VideoReviewSelection) {
    const video = media.current;
    if (!video || duration === 0) return;
    video.pause();
    seek(selectionRange(next).start);
    setAnnotation(value);
    setSelection(next);
  }

  const Root = rootElement(as);
  return (
    <VideoReviewContext
      value={{ duration, time, selection, annotation, setMedia, seek, capture, selectAnnotation }}
    >
      <Root data-comp0="video-review" {...props}>
        {children}
      </Root>
    </VideoReviewContext>
  );
}

export type VideoReviewMediaProps = ComponentProps<"video"> & AsProp;

export function VideoReviewMedia({ as, ref, controls = true, ...props }: VideoReviewMediaProps) {
  const { setMedia } = useVideoReviewContext("VideoReviewMedia");
  const composed = useComposedRefs(ref, setMedia);
  const Part = partElement(as, "video");
  // The host supplies captions or another equivalent for the media it provides.
  return <Part data-comp0="video-review-media" {...props} ref={composed} controls={controls} />;
}

export type VideoReviewScrubberProps = Omit<
  ComponentProps<"input">,
  "type" | "min" | "max" | "value" | "defaultValue" | "aria-valuetext"
> &
  AsProp;

export function VideoReviewScrubber({
  as,
  step = 0.01,
  disabled,
  onChange,
  onKeyDown,
  ...props
}: VideoReviewScrubberProps) {
  const { duration, time, seek } = useVideoReviewContext("VideoReviewScrubber");
  const Part = partElement(as, "input");
  const explicitStep = Number(step);
  const stepSize = Number.isFinite(explicitStep) && explicitStep > 0 ? explicitStep : 1;
  const lastStep = Math.floor(duration / stepSize + 1e-10) * stepSize;
  const atOffStepEnd = step !== "any" && time === duration && duration - lastStep > 1e-10;
  return (
    <Part
      data-comp0="video-review-scrubber"
      {...props}
      type="range"
      min={0}
      max={duration}
      step={atOffStepEnd ? "any" : step}
      value={time}
      disabled={disabled || duration === 0}
      aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
      onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || disabled || duration === 0) return;
        let next: number | "end";
        if (event.key === "End") next = "end";
        else if (atOffStepEnd) {
          const rtl = writingDirection(event.currentTarget) === "rtl";
          if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowRight" : "ArrowLeft")) {
            next = lastStep;
          } else if (event.key === "ArrowUp" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
            next = duration;
          } else return;
        } else return;
        event.preventDefault();
        seek(next);
      }}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        if (!event.defaultPrevented) seek(event.currentTarget.valueAsNumber);
      }}
    />
  );
}

export type VideoReviewCaptureProps = ComponentProps<"button"> & AsProp & { edge: VideoReviewEdge };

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

export type VideoReviewAnnotationProps = Omit<ComponentProps<"button">, "value"> &
  AsProp & {
    /** Unique comment identity. */
    value: string;
    position: VideoReviewSelection;
  };

export function VideoReviewAnnotation({
  as,
  value,
  position,
  style,
  onClick,
  onKeyDown,
  disabled,
  ...props
}: VideoReviewAnnotationProps) {
  const { duration, annotation, selection, selectAnnotation } =
    useVideoReviewContext("VideoReviewAnnotation");
  const warn = useWarnOnce();
  const valid = validSelection(position);
  if (!valid) {
    warn(
      `VideoReview:annotation:${value}`,
      "VideoReviewAnnotation requires finite, nonnegative times and an ordered segment. The annotation was disabled.",
    );
  }
  const native = as === undefined || as === "button";
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="video-review-annotation"
      aria-description={valid ? describeSelection(position) : undefined}
      {...props}
      type={native ? (props.type ?? "button") : undefined}
      data-kind={valid ? position.kind : undefined}
      aria-pressed={valid && annotation === value && sameSelection(selection, position)}
      style={{ ...rangeStyle(valid ? position : firstFrame, duration), ...style }}
      {...disabledProps<HTMLButtonElement>(disabled || !valid || duration === 0, {
        native,
        onKeyDown,
        onClick(event) {
          onClick?.(event);
          if (!event.defaultPrevented && valid) selectAnnotation(value, position);
        },
      })}
    />
  );
}

export type VideoReviewSelectionRangeProps = ComponentProps<"div"> & AsProp;

export function VideoReviewSelectionRange({ as, style, ...props }: VideoReviewSelectionRangeProps) {
  const { duration, selection } = useVideoReviewContext("VideoReviewSelectionRange");
  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="video-review-selection-range"
      {...props}
      data-kind={selection.kind}
      aria-hidden="true"
      style={{ ...rangeStyle(selection, duration), ...style }}
    />
  );
}
