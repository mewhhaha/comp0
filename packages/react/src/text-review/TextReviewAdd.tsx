import { type ComponentProps } from "react";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewAddProps = ComponentProps<"button"> & AsProp;

export function TextReviewAdd({ as, disabled, onClick, onKeyDown, ...props }: TextReviewAddProps) {
  const review = useTextReviewContext("TextReviewAdd");
  const native = as === undefined || as === "button";
  const availability = disabledProps<HTMLButtonElement>(disabled || !review.canHighlight, {
    native,
    onKeyDown,
    onClick(event) {
      onClick?.(event);
      if (!event.defaultPrevented) review.addHighlight();
    },
  });
  const Part = partElement(as, "button");
  return (
    <Part
      {...props}
      type={native ? (props.type ?? "button") : undefined}
      data-comp0="text-review-add"
      {...availability}
    />
  );
}
