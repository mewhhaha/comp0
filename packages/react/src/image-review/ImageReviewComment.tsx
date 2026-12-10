import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useImageReviewContext } from "./image-review-shared.js";

export type ImageReviewCommentProps = Omit<ComponentProps<"button">, "type" | "value"> &
  AsProp & {
    /** Identifier shared with the annotation marker. */
    value: string;
  };

export function ImageReviewComment({ as, value, onClick, ...props }: ImageReviewCommentProps) {
  const review = useImageReviewContext("ImageReviewComment");
  const selected = review.value === value;
  const Part = partElement(as, "button");
  return (
    <Part
      data-comp0="image-review-comment"
      {...props}
      type={as === undefined || as === "button" ? "button" : undefined}
      aria-pressed={selected}
      data-selected={dataAttr(selected)}
      data-value={value}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) review.setValue(value);
      }}
    />
  );
}
