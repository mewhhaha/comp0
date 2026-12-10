import { useState, type ComponentProps } from "react";
import { disabledProps } from "../internal/disabled.js";
import { type AsProp, partElement } from "../internal/polymorphic.js";
import { useTextReviewContext } from "./text-review-shared.js";

export type TextReviewAddProps = ComponentProps<"button"> & AsProp;

export function TextReviewAdd({
  as,
  disabled,
  onClick,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: TextReviewAddProps) {
  const review = useTextReviewContext("TextReviewAdd");
  const [focused, setFocused] = useState(false);
  const native = as === undefined || as === "button";
  // A successful submission clears the selection. Keep the focused button available to
  // the tab sequence as an ARIA-disabled control until the user moves away.
  const availability = disabledProps<HTMLButtonElement>(disabled || !review.canHighlight, {
    native: native && (Boolean(disabled) || !focused),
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
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
    />
  );
}
