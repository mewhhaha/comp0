import { useLayoutEffect, useState, type ReactNode } from "react";
import { useControllableState } from "@comp0/core";
import { useWarnOnce } from "../internal/dev.js";
import { type RootProps, rootElement } from "../internal/polymorphic.js";
import { createValueStore } from "../internal/value-store.js";
import {
  clampPosition,
  type MediaCompareMode,
  type MediaCompareSide,
} from "./media-compare-model.js";
import { createPlayback, idlePlayback } from "./media-compare-playback.js";
import { MediaCompareContext, MediaComparePlaybackContext } from "./media-compare-shared.js";

export type MediaCompareProps = RootProps<{
  children?: ReactNode | undefined;
  /** How the versions are shown against each other. Defaults to "wipe". */
  mode?: MediaCompareMode | undefined;
  /**
   * Position of the handle from 0 to 100: where a wipe splits the two versions, or how far an
   * onion skin has faded from the first to the second.
   */
  value?: number | undefined;
  defaultValue?: number | undefined;
  onChange?: ((value: number) => void) | undefined;
  /** The version a switch shows, and the one heard whenever the mode does not decide it. */
  shown?: MediaCompareSide | undefined;
  defaultShown?: MediaCompareSide | undefined;
  onShownChange?: ((shown: MediaCompareSide) => void) | undefined;
}>;

/** Compares two versions of an image, a video, a recording or a rendered scene. */
export function MediaCompare({
  as,
  children,
  mode = "wipe",
  value,
  defaultValue = 50,
  onChange,
  shown: shownProp,
  defaultShown = "after",
  onShownChange,
  ...props
}: MediaCompareProps) {
  const warn = useWarnOnce();
  const [stored, setPosition] = useControllableState({ value, defaultValue, onChange });
  const [shown, setShown] = useControllableState<MediaCompareSide>({
    value: shownProp,
    defaultValue: defaultShown,
    onChange: onShownChange,
  });
  const [dragging, setDragging] = useState(false);
  const [player] = useState(() => {
    const state = createValueStore(idlePlayback);
    return { state, playback: createPlayback(state) };
  });
  const position = clampPosition(stored);
  if (position !== stored) {
    warn("media-compare-value", "MediaCompare requires a value from 0 to 100.");
  }

  useLayoutEffect(() => {
    player.playback.setBalance({ mode, position, shown });
  }, [player, mode, position, shown]);

  const Root = rootElement(as);
  return (
    <MediaComparePlaybackContext value={player}>
      <MediaCompareContext
        value={{ mode, position, shown, dragging, setPosition, setShown, setDragging }}
      >
        <Root data-comp0="media-compare" {...props}>
          {children}
        </Root>
      </MediaCompareContext>
    </MediaComparePlaybackContext>
  );
}
