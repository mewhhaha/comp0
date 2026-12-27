import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useStoreSelector } from "../internal/value-store.js";
import { useMediaComparePlayback } from "./media-compare-shared.js";

export type MediaComparePlayProps = ComponentProps<"button"> &
  AsProp & {
    /** Accessible name while paused. */
    playLabel?: string | undefined;
    /** Accessible name while playing. */
    pauseLabel?: string | undefined;
  };

/** Plays and pauses both versions together. Disabled until they have loaded. */
export function MediaComparePlay({
  as,
  type,
  disabled,
  playLabel = "Play both versions",
  pauseLabel = "Pause both versions",
  onClick,
  onKeyDown,
  ...props
}: MediaComparePlayProps) {
  const { playback, state } = useMediaComparePlayback("MediaComparePlay");
  const playing = useStoreSelector(state, (current) => current.playing);
  const ready = useStoreSelector(state, (current) => current.duration > 0);
  const native = as === undefined || as === "button";
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="media-compare-play"
      aria-label={playing ? pauseLabel : playLabel}
      {...props}
      type={native ? (type ?? "button") : undefined}
      data-playing={dataAttr(playing)}
      {...disabledProps<HTMLButtonElement>(disabled || !ready, {
        native,
        onKeyDown,
        onClick(event) {
          onClick?.(event);
          if (!event.defaultPrevented) playback.toggle();
        },
      })}
    />
  );
}
