import { type ComponentProps, type MouseEvent } from "react";
import { useComposedRefs } from "@comp0/core";
import { isInteractiveTarget } from "../internal/interactive-target.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewPassageProps = ComponentProps<"div"> & AsProp;

export function TextReviewPassage({ as, onClick, ref, ...props }: TextReviewPassageProps) {
  const review = useTextReviewContext("TextReviewPassage");
  const contentRef = useComposedRefs(ref, review.setContent);
  const Part = partElement(as, "div");
  return (
    <Part
      {...props}
      data-comp0="text-review-passage"
      ref={contentRef}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        onClick?.(event);
        if (event.defaultPrevented || event.detail === 0) return;
        if (isInteractiveTarget(event.target)) return;
        review.activateAt(event.clientX, event.clientY);
      }}
    />
  );
}
