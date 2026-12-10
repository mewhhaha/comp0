import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { useWarnOnce } from "../internal/dev.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import {
  type ImageReviewAnnotation,
  annotationStyle,
  isValidAnnotation,
} from "./image-review-model.js";
import { useImageReviewContext } from "./image-review-shared.js";

export type ImageReviewMarkerProps = Omit<ComponentProps<"button">, "type" | "value"> &
  AsProp & {
    /** Identifier shared with the corresponding comment button. */
    value: string;
    annotation: ImageReviewAnnotation;
  };

export function ImageReviewMarker({
  as,
  value,
  annotation,
  style,
  onClick,
  ...props
}: ImageReviewMarkerProps) {
  const review = useImageReviewContext("ImageReviewMarker");
  const warn = useWarnOnce();
  const selected = review.value === value;
  if (!isValidAnnotation(annotation)) {
    warn(
      `image-review:${value}`,
      "ImageReviewMarker requires coordinates inside the image and a positive region size.",
    );
    return null;
  }

  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="image-review-marker"
      {...props}
      type={as === undefined || as === "button" ? "button" : undefined}
      aria-pressed={selected}
      data-selected={dataAttr(selected)}
      data-kind={annotation.kind}
      data-value={value}
      style={{
        ...style,
        ...annotationStyle(annotation),
        pointerEvents: review.mode && review.onCreate ? "none" : style?.pointerEvents,
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) review.setValue(value);
      }}
    />
  );
}
