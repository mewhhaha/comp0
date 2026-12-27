import { useCallback, type ComponentProps } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useMediaComparePlayback, useMediaCompareSide } from "./media-compare-shared.js";

export type MediaCompareMediaProps = ComponentProps<"video"> & AsProp;

/**
 * The video of one version, or its sound with `as="audio"`. The two play, pause and seek
 * together, and the comparison sets their volume so that only what is shown is heard.
 */
export function MediaCompareMedia({ as, ref, ...props }: MediaCompareMediaProps) {
  const side = useMediaCompareSide("MediaCompareMedia");
  const { playback } = useMediaComparePlayback("MediaCompareMedia");
  // Semantic identity: a new callback would disconnect and reconnect the element.
  const connect = useCallback(
    (element: HTMLVideoElement | null) => {
      if (element) return playback.connect(side, element);
    },
    [playback, side],
  );
  const composed = useComposedRefs(ref, connect);
  const Part = partElement(as, "video");
  // The host supplies captions or another equivalent for the media it provides.
  return <Part data-comp0="media-compare-media" {...props} ref={composed} />;
}
