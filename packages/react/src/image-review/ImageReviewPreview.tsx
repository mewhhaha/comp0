import { type ComponentProps } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  type ImageReviewAnnotation,
  annotationStyle,
  isValidAnnotation,
} from "./image-review-model.js";
import { useImageReviewSurfaceContext } from "./image-review-shared.js";

export type ImageReviewPreviewProps = ComponentProps<"div"> &
  AsProp & {
    /** Optional host draft geometry to display in place of the interaction cursor. */
    annotation?: ImageReviewAnnotation | undefined;
  };

/** Optional visual cursor or region outline during annotation placement. */
export function ImageReviewPreview({ as, annotation, style, ...props }: ImageReviewPreviewProps) {
  const surface = useImageReviewSurfaceContext("ImageReviewPreview");
  const preview = annotation ?? surface.preview;
  if (!preview || (annotation && !isValidAnnotation(annotation))) return null;
  const Part = partElement(as, "div");
  return (
    <Part
      data-comp0="image-review-preview"
      {...props}
      aria-hidden="true"
      data-kind={preview.kind}
      style={{ ...style, ...annotationStyle(preview), pointerEvents: "none" }}
    />
  );
}
