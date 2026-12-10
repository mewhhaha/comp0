import { type ComponentProps, type MouseEvent } from "react";
import { useComposedRefs } from "@comp0/core";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewContentProps = ComponentProps<"div"> & AsProp;

export function TextReviewContent({ as, onClick, ref, ...props }: TextReviewContentProps) {
  const review = useTextReviewContext("TextReviewContent");
  const contentRef = useComposedRefs(ref, review.setContent);
  const Part = partElement(as, "div");
  return (
    <Part
      {...props}
      data-comp0="text-review-content"
      ref={contentRef}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || event.detail === 0) return;
        const target = event.target as Element;
        if (target.closest("a[href], button, input, select, textarea, [contenteditable=true]"))
          return;
        review.activateAt(event.clientX, event.clientY);
      }}
    />
  );
}
