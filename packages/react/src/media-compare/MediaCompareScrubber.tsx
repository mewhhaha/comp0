import { type ChangeEvent, type ComponentProps, type CSSProperties } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useStoreSelector } from "../internal/value-store.js";
import { useMediaComparePlayback } from "./media-compare-shared.js";

function clock(seconds: number) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export type MediaCompareScrubberProps = Omit<
  ComponentProps<"input">,
  "type" | "min" | "max" | "value" | "defaultValue"
> &
  AsProp;

/** The shared playback position in seconds, as a native range input that seeks both versions. */
export function MediaCompareScrubber({
  as,
  step = "any",
  disabled,
  style,
  onChange,
  ...props
}: MediaCompareScrubberProps) {
  const { playback, state } = useMediaComparePlayback("MediaCompareScrubber");
  const { duration, time } = useStoreSelector(state, (current) => current);
  const progress = duration > 0 ? (time / duration) * 100 : 0;
  const Part = partElement(as, "input");
  return (
    <Part
      data-comp0="media-compare-scrubber"
      aria-valuetext={`${clock(time)} of ${clock(duration)}`}
      {...props}
      type="range"
      min={0}
      max={duration}
      step={step}
      value={time}
      disabled={disabled || duration === 0}
      style={{ ...style, "--comp0-media-compare-progress": `${progress}%` } as CSSProperties}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onChange?.(event);
        if (!event.defaultPrevented) playback.seek(event.currentTarget.valueAsNumber);
      }}
    />
  );
}
