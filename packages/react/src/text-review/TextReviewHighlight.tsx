import { type ComponentProps } from "react";
import { dataAttr } from "@comp0/core";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewHighlightProps = ComponentProps<"button"> &
  AsProp & {
    /** Id of the annotation whose passage this button reveals. */
    annotationId: string;
  };

export function TextReviewHighlight({
  annotationId,
  as,
  disabled,
  onClick,
  onKeyDown,
  ...props
}: TextReviewHighlightProps) {
  const review = useTextReviewContext("TextReviewHighlight");
  const native = as === undefined || as === "button";
  const availability = disabledProps<HTMLButtonElement>(disabled, {
    native,
    onKeyDown,
    onClick(event) {
      onClick?.(event);
      if (!event.defaultPrevented) review.activate(annotationId, true);
    },
  });
  const active = review.activeId === annotationId;
  const Part = partElement(as, "button");
  return (
    <Part
      {...props}
      type={native ? (props.type ?? "button") : undefined}
      data-comp0="text-review-highlight"
      data-active={dataAttr(active)}
      aria-pressed={props["aria-pressed"] ?? active}
      {...availability}
    />
  );
}
