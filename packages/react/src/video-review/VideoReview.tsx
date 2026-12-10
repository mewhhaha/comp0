import {
  useCallback,
  useRef,
  useState,
  type MouseEvent,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
  type RefCallback,
} from "react";
import { useComposedRefs, useControllableState } from "@comp0/core";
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
  const pendingSeek = useRef<number | null>(null);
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
      const target = pendingSeek.current;
      // Rapid requests can leave a completion event queued for an earlier position.
      if (
        event?.type === "emptied" ||
        (event?.type === "seeked" && target !== null && Math.abs(currentTime - target) < 0.01)
      ) {
        pendingSeek.current = null;
      }
      const currentDuration = element.duration;
      const duration =
        Number.isFinite(currentDuration) && currentDuration > 0 ? currentDuration : 0;
      const time = clipTime(pendingSeek.current ?? currentTime, duration);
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

  function seek(next: number) {
    const video = media.current;
    if (!video || duration === 0) return;
    const time = clipTime(next, duration);
    // Some video engines report the previous frame until the decoder finishes seeking.
    if (video.currentTime !== time || video.seeking) {
      pendingSeek.current = time;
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
    const time = clipTime(pendingSeek.current ?? video.currentTime, duration);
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

export type VideoReviewCaptureProps = ComponentProps<"button"> & AsProp & { edge: VideoReviewEdge };

export function VideoReviewCapture({
  as,
  edge,
  disabled,
  onClick,
  ...props
}: VideoReviewCaptureProps) {
  const { duration, capture } = useVideoReviewContext("VideoReviewCapture");
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="video-review-capture"
      type="button"
      {...props}
      disabled={disabled || duration === 0}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) capture(edge);
      }}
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
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="video-review-annotation"
      type="button"
      aria-description={valid ? describeSelection(position) : undefined}
      {...props}
      data-kind={valid ? position.kind : undefined}
      disabled={disabled || !valid || duration === 0}
      aria-pressed={valid && annotation === value && sameSelection(selection, position)}
      style={{ ...rangeStyle(valid ? position : firstFrame, duration), ...style }}
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented && valid) selectAnnotation(value, position);
      }}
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
