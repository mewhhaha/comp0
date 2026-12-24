import { type CSSProperties } from "react";

/** Which of the two versions a part refers to. */
export type MediaCompareSide = "before" | "after";

/** How the two versions are shown against each other. */
export type MediaCompareMode = "side-by-side" | "wipe" | "onion-skin" | "difference" | "switch";

/** Everything that decides how much of each version is seen and heard. */
export type MediaCompareBalance = {
  mode: MediaCompareMode;
  position: number;
  shown: MediaCompareSide;
};

export function clampPosition(position: number) {
  if (!Number.isFinite(position)) return 50;
  return Math.min(100, Math.max(0, position));
}

/** Only these modes have something to drag. */
export function hasPosition(mode: MediaCompareMode) {
  return mode === "wipe" || mode === "onion-skin";
}

/** The styles that make one version part of the comparison; layout stays with the consumer. */
export function versionStyle(
  side: MediaCompareSide,
  { mode, position, shown }: MediaCompareBalance,
): CSSProperties {
  if (mode === "side-by-side") return {};
  const stacked: CSSProperties = { gridArea: "1 / 1" };
  if (mode === "wipe") {
    // Each side is clipped, not just the top one, so transparent media never shows through.
    if (side === "before") return { ...stacked, clipPath: `inset(0 ${100 - position}% 0 0)` };
    return { ...stacked, clipPath: `inset(0 0 0 ${position}%)` };
  }
  if (mode === "onion-skin") {
    if (side === "before") return { ...stacked, opacity: 1 - position / 100 };
    // Adding the two weighted layers is an exact mix, also where the media is transparent.
    return { ...stacked, opacity: position / 100, mixBlendMode: "plus-lighter" };
  }
  if (mode === "difference") {
    return side === "after" ? { ...stacked, mixBlendMode: "difference" } : stacked;
  }
  return side === shown ? stacked : { ...stacked, visibility: "hidden" };
}

export type MediaCompareAudibleOptions = MediaCompareBalance & {
  /** Playhead as a fraction of the duration. */
  progress: number;
  /** Sound has no picture to split, so a wipe splits its timeline instead. */
  timeline: boolean;
};

/** The volume of one version, from 0 to 1. The two always add up to 1, so nothing doubles. */
export function audibleShare(
  side: MediaCompareSide,
  { mode, position, shown, progress, timeline }: MediaCompareAudibleOptions,
) {
  let after = shown === "after" ? 1 : 0;
  if (mode === "onion-skin") after = position / 100;
  // The seam uncovers the first version up to it, so a playhead past it has reached the second.
  if (mode === "wipe" && timeline) after = progress * 100 >= position ? 1 : 0;
  // A split picture plays the sound of the version that covers more of it.
  if (mode === "wipe" && !timeline) after = position < 50 ? 1 : 0;
  return side === "after" ? after : 1 - after;
}

/** Text for the handle: how much of each version is showing. */
export function describePosition(mode: MediaCompareMode, position: number) {
  const share = Math.round(position);
  const before = mode === "wipe" ? share : 100 - share;
  return `${before}% before, ${100 - before}% after`;
}
