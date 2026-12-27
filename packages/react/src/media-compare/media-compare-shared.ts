import { createRequiredContext } from "../internal/context.js";
import { type ValueStore } from "../internal/value-store.js";
import { type MediaCompareBalance, type MediaCompareSide } from "./media-compare-model.js";
import { type Playback, type PlaybackState } from "./media-compare-playback.js";

type MediaCompareContextValue = MediaCompareBalance & {
  dragging: boolean;
  setPosition: (position: number) => void;
  setShown: (side: MediaCompareSide) => void;
  setDragging: (dragging: boolean) => void;
};

export const [MediaCompareContext, useMediaCompareContext] =
  createRequiredContext<MediaCompareContextValue>("MediaCompare");

/** Kept apart from the balance, so dragging does not reconnect or re-render the players. */
export const [MediaComparePlaybackContext, useMediaComparePlayback] = createRequiredContext<{
  playback: Playback;
  state: ValueStore<PlaybackState>;
}>("MediaCompare");

export const [MediaCompareSideContext, useMediaCompareSide] =
  createRequiredContext<MediaCompareSide>("MediaCompareVersion");
