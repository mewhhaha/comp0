import { type ComponentProps, type SyntheticEvent } from "react";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewSelectionProps = Omit<
  ComponentProps<"textarea">,
  "children" | "defaultValue" | "readOnly" | "value"
> &
  AsProp;

export function TextReviewSelection({ as, onSelect, ...props }: TextReviewSelectionProps) {
  const review = useTextReviewContext("TextReviewSelection");
  const Part = partElement(as, "textarea");
  return (
    <Part
      {...props}
      data-comp0="text-review-selection"
      value={review.text}
      readOnly
      onSelect={(event: SyntheticEvent<HTMLTextAreaElement>) => {
        onSelect?.(event);
        if (event.defaultPrevented) return;
        const { selectionStart, selectionEnd } = event.currentTarget;
        review.selectOffsets(selectionStart, selectionEnd);
      }}
    />
  );
}
