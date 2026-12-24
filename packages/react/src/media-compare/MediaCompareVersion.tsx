import { type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { type MediaCompareSide, versionStyle } from "./media-compare-model.js";
import { MediaCompareSideContext, useMediaCompareContext } from "./media-compare-shared.js";

export type MediaCompareVersionProps = ComponentProps<"div"> &
  AsProp & {
    /** Which version this is. A wipe shows "before" on the left and "after" on the right. */
    value: MediaCompareSide;
  };

/** One version. Holds any media: an image, a video, a canvas or a drawing of a sound. */
export function MediaCompareVersion({ as, value, style, ...props }: MediaCompareVersionProps) {
  const compare = useMediaCompareContext("MediaCompareVersion");
  const Part = partElement(as, "div");
  return (
    <MediaCompareSideContext value={value}>
      <Part
        data-comp0="media-compare-version"
        {...props}
        data-value={value}
        style={{ ...style, ...versionStyle(value, compare) }}
      />
    </MediaCompareSideContext>
  );
}
